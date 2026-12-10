<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

sessionStart();

function usersRespond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

const MANAGED_ROLES = ['consumer', 'pharmacist', 'regulator', 'admin'];

try {
    $pdo = db();
    ensureUserSchema($pdo);
    ensureAvatarTable($pdo);
    ensureResetRequestTable($pdo);

    $adminId = (int) ($_SESSION['user_id'] ?? 0);
    $check = $pdo->prepare('SELECT role FROM users WHERE id = ? AND is_active = TRUE');
    $check->execute([$adminId]);
    if (($check->fetch()['role'] ?? null) !== 'admin') {
        usersRespond(['error' => 'Only administrators can manage users.'], 403);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $rows = $pdo->query(
            'SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.created_at, u.password_changed_at,
                    (SELECT COUNT(*) FROM verification_logs v WHERE v.user_id = u.id) AS scan_count,
                    (SELECT COUNT(*) FROM incident_reports r WHERE r.reporter_user_id = u.id) AS report_count,
                    REPLACE(CAST(UNIX_TIMESTAMP(a.updated_at) AS CHAR), \'.\', \'\') AS avatar_version
             FROM users u LEFT JOIN user_avatars a ON a.user_id = u.id
             ORDER BY u.id DESC LIMIT 1000'
        )->fetchAll();
        $users = array_map(fn(array $u) => [
            'id' => (int) $u['id'],
            'name' => $u['full_name'],
            'contact' => $u['email'] ?? $u['phone'],
            'role_key' => $u['role'],
            'role' => roleLabel($u['role']),
            'is_active' => (bool) $u['is_active'],
            'email' => $u['email'],
            'phone' => $u['phone'],
            'scan_count' => (int) $u['scan_count'],
            'report_count' => (int) $u['report_count'],
            'avatar_version' => $u['avatar_version'],
            'created_at' => $u['created_at'],
            'is_self' => (int) $u['id'] === $adminId,
        ], $rows);
        $counts = [];
        foreach ($users as $u) {
            $counts[$u['role_key']] = ($counts[$u['role_key']] ?? 0) + 1;
        }
        $requests = $pdo->query(
            "SELECT q.id, q.user_id, q.created_at, u.full_name, COALESCE(u.email, u.phone) AS contact, u.role
             FROM password_reset_requests q JOIN users u ON u.id = q.user_id
             WHERE q.status = 'pending' AND u.is_active = TRUE
             ORDER BY q.created_at DESC LIMIT 200"
        )->fetchAll();
        $resetRequests = array_map(fn(array $q) => [
            'id' => (int) $q['id'],
            'user_id' => (int) $q['user_id'],
            'name' => $q['full_name'],
            'contact' => $q['contact'],
            'role' => roleLabel($q['role']),
            'created_at' => $q['created_at'],
        ], $requests);
        usersRespond(['users' => $users, 'counts' => $counts, 'reset_requests' => $resetRequests]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        usersRespond(['error' => 'Method not allowed.'], 405);
    }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        usersRespond(['error' => 'Invalid request.'], 400);
    }

    // Admin registers a new account of any role (no admin access code needed).
    if (($input['action'] ?? '') === 'create') {
        $name = trim((string) ($input['full_name'] ?? ''));
        $role = (string) ($input['role'] ?? '');
        $password = (string) ($input['password'] ?? '');
        $identifier = parseIdentifier((string) ($input['email'] ?? ''));
        if (!in_array($role, MANAGED_ROLES, true)) {
            usersRespond(['error' => 'Choose Consumer, Pharmacist, Drug Officer, or Admin.'], 422);
        }
        if ($name === '' || mb_strlen($name) > 150) {
            usersRespond(['error' => 'Enter your full name (up to 150 characters).'], 422);
        }
        if ($identifier === null) {
            usersRespond(['error' => 'Enter a valid email address or mobile number (e.g. 01712345678).'], 422);
        }
        if (strlen($password) < 8) {
            usersRespond(['error' => 'Use a password with at least 8 characters.'], 422);
        }
        [$email, $phone] = $identifier;
        try {
            $insert = $pdo->prepare(
                'INSERT INTO users (email, phone, full_name, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)'
            );
            $insert->execute([$email, $phone, $name, hashPassword($password), $role]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                usersRespond(['error' => 'An account with that email or mobile number already exists.'], 409);
            }
            throw $error;
        }
        usersRespond(['ok' => true, 'user_id' => (int) $pdo->lastInsertId()], 201);
    }

    // Admin permanently deletes an account. Incident reports are kept as regulatory evidence.
    if (($input['action'] ?? '') === 'delete') {
        $targetId = filter_var($input['user_id'] ?? null, FILTER_VALIDATE_INT);
        if (!$targetId) {
            usersRespond(['error' => 'Choose a valid user.'], 422);
        }
        if ($targetId === $adminId) {
            usersRespond(['error' => 'You cannot delete your own account.'], 422);
        }
        $target = $pdo->prepare('SELECT id, full_name FROM users WHERE id = ?');
        $target->execute([$targetId]);
        $targetUser = $target->fetch();
        if (!$targetUser) {
            usersRespond(['error' => 'User not found.'], 404);
        }
        $deleteScans = ($input['delete_scans'] ?? false) === true;

        $pdo->beginTransaction();
        try {
            if ($deleteScans) {
                // Reports that pointed at these scans keep their text but lose the scan link and photo.
                $pdo->prepare('UPDATE incident_reports SET verification_log_id = NULL WHERE verification_log_id IN (SELECT id FROM verification_logs WHERE user_id = ?)')
                    ->execute([$targetId]);
                $scans = $pdo->prepare('DELETE FROM verification_logs WHERE user_id = ?');
                $scans->execute([$targetId]);
                $scanCount = $scans->rowCount();
            } else {
                $scans = $pdo->prepare('UPDATE verification_logs SET user_id = NULL WHERE user_id = ?');
                $scans->execute([$targetId]);
                $scanCount = $scans->rowCount();
            }
            $pdo->prepare('UPDATE incident_reports SET reviewed_by = NULL WHERE reviewed_by = ?')->execute([$targetId]);
            // Avatar, reset codes and reset requests are removed automatically (ON DELETE CASCADE).
            $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$targetId]);
            $pdo->commit();
        } catch (Throwable $error) {
            $pdo->rollBack();
            throw $error;
        }
        usersRespond([
            'ok' => true,
            'name' => $targetUser['full_name'],
            'scans' => $scanCount,
            'scans_deleted' => $deleteScans,
        ]);
    }

    // Admin generates a one-time reset code to give to a user (works without email).
    if (($input['action'] ?? '') === 'reset_code') {
        $targetId = filter_var($input['user_id'] ?? null, FILTER_VALIDATE_INT);
        if (!$targetId) {
            usersRespond(['error' => 'Choose a valid user.'], 422);
        }
        if ($targetId === $adminId) {
            usersRespond(['error' => 'Change your own password from My Profile.'], 422);
        }
        $target = $pdo->prepare('SELECT id, full_name, COALESCE(email, phone) AS contact, is_active FROM users WHERE id = ?');
        $target->execute([$targetId]);
        $targetUser = $target->fetch();
        if (!$targetUser) {
            usersRespond(['error' => 'User not found.'], 404);
        }
        if (!$targetUser['is_active']) {
            usersRespond(['error' => 'This account is deactivated. Activate it before resetting the password.'], 422);
        }
        $minutes = 60;
        [$code] = issueResetCode($pdo, $targetId, $minutes);
        $pdo->prepare("UPDATE password_reset_requests SET status = 'code_issued', handled_by = ?, handled_at = NOW(6) WHERE user_id = ? AND status = 'pending'")
            ->execute([$adminId, $targetId]);
        usersRespond([
            'ok' => true,
            'code' => $code,
            'expires_minutes' => $minutes,
            'name' => $targetUser['full_name'],
            'contact' => $targetUser['contact'],
        ]);
    }

    if (($input['action'] ?? '') !== 'update') {
        usersRespond(['error' => 'Invalid request.'], 400);
    }

    $userId = filter_var($input['user_id'] ?? null, FILTER_VALIDATE_INT);
    if (!$userId) {
        usersRespond(['error' => 'Choose a valid user.'], 422);
    }
    if ($userId === $adminId) {
        usersRespond(['error' => 'You cannot change your own role or status.'], 422);
    }

    $fields = [];
    $values = [];
    if (array_key_exists('role', $input)) {
        if (!in_array($input['role'], MANAGED_ROLES, true)) {
            usersRespond(['error' => 'Choose Consumer, Pharmacist, Drug Officer, or Admin.'], 422);
        }
        $fields[] = 'role = ?';
        $values[] = $input['role'];
    }
    if (array_key_exists('is_active', $input)) {
        $fields[] = 'is_active = ?';
        $values[] = $input['is_active'] ? 1 : 0;
    }
    if (!$fields) {
        usersRespond(['error' => 'Nothing to update.'], 422);
    }
    $values[] = $userId;
    $update = $pdo->prepare('UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?');
    $update->execute($values);

    $exists = $pdo->prepare('SELECT id FROM users WHERE id = ?');
    $exists->execute([$userId]);
    if (!$exists->fetch()) {
        usersRespond(['error' => 'User not found.'], 404);
    }
    usersRespond(['ok' => true]);
} catch (Throwable $error) {
    error_log('PharmaVerify user management error: ' . $error->getMessage());
    usersRespond(['error' => 'Could not load or update users. Check the database connection.'], 503);
}
