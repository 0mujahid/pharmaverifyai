<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

sessionStart();

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function publicUser(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'name' => $user['full_name'],
        'role' => roleLabel($user['role']),
        'role_key' => $user['role'],
        'avatar_version' => avatarVersion(db(), (int) $user['id']),
    ];
}

const RESET_CODE_MINUTES = 15;
const RESET_MAX_ATTEMPTS = 5;
const RESET_MAX_REQUESTS_PER_HOUR = 5;
const ADMIN_RESET_CODE_MINUTES = 60;

const REGISTER_ROLES = ['consumer', 'pharmacist', 'regulator', 'admin'];
const LOGIN_ROLES = ['consumer', 'pharmacist', 'regulator', 'manufacturer', 'admin'];

try {
    $pdo = db();
    ensureUserSchema($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($_GET['action'] ?? '') === 'me') {
        if (empty($_SESSION['user_id'])) {
            respond(['user' => null]);
        }
        $statement = $pdo->prepare('SELECT id, full_name, role, is_active FROM users WHERE id = ?');
        $statement->execute([$_SESSION['user_id']]);
        $user = $statement->fetch();
        if (!$user || !$user['is_active']) {
            $_SESSION = [];
            session_destroy();
            respond(['user' => null]);
        }
        respond(['user' => publicUser($user)]);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($_GET['action'] ?? '') === 'profile') {
        if (empty($_SESSION['user_id'])) {
            respond(['error' => 'Sign in to view your profile.'], 401);
        }
        $statement = $pdo->prepare(
            'SELECT u.id, u.full_name, u.email, u.phone, u.role, u.created_at, u.password_changed_at,
                    (SELECT COUNT(*) FROM verification_logs v WHERE v.user_id = u.id) AS scan_count,
                    (SELECT COUNT(*) FROM incident_reports r WHERE r.reporter_user_id = u.id) AS report_count
             FROM users u WHERE u.id = ? AND u.is_active = TRUE'
        );
        $statement->execute([$_SESSION['user_id']]);
        $user = $statement->fetch();
        if (!$user) {
            respond(['error' => 'Your session has expired. Sign in again.'], 401);
        }
        respond(['profile' => [
            'id' => (int) $user['id'],
            'name' => $user['full_name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'role' => roleLabel($user['role']),
            'role_key' => $user['role'],
            'created_at' => $user['created_at'],
            'password_changed_at' => $user['password_changed_at'],
            'scan_count' => (int) $user['scan_count'],
            'report_count' => (int) $user['report_count'],
            'avatar_version' => avatarVersion($pdo, (int) $user['id']),
        ]]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(['error' => 'Method not allowed.'], 405);
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        respond(['error' => 'Invalid request body.'], 400);
    }
    $action = $input['action'] ?? '';

    if ($action === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $cookie = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $cookie['path'], $cookie['domain'], $cookie['secure'], $cookie['httponly']);
        }
        session_destroy();
        respond(['ok' => true]);
    }

    if ($action === 'register') {
        $name = trim((string) ($input['full_name'] ?? ''));
        $password = (string) ($input['password'] ?? '');
        $role = (string) ($input['role'] ?? 'consumer');
        $identifier = parseIdentifier((string) ($input['email'] ?? ''));
        $nameLength = mb_strlen($name);

        if (!in_array($role, REGISTER_ROLES, true)) {
            respond(['error' => 'Choose Consumer, Pharmacist, Drug Officer, or Admin.'], 422);
        }
        if ($name === '' || $nameLength > 150) {
            respond(['error' => 'Enter your full name (up to 150 characters).'], 422);
        }
        if ($identifier === null) {
            respond(['error' => 'Enter a valid email address or mobile number (e.g. 01712345678).'], 422);
        }
        if (strlen($password) < 8) {
            respond(['error' => 'Use a password with at least 8 characters.'], 422);
        }
        if ($role === 'admin') {
            $expected = (string) appConfig('admin_registration_code', '');
            $given = trim((string) ($input['admin_code'] ?? ''));
            if ($expected === '' || !hash_equals($expected, $given)) {
                respond(['error' => 'The admin access code is incorrect.'], 403);
            }
        }

        [$email, $phone] = $identifier;
        $statement = $pdo->prepare(
            'INSERT INTO users (email, phone, full_name, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)'
        );
        $statement->execute([$email, $phone, $name, hashPassword($password), $role]);
        $user = ['id' => $pdo->lastInsertId(), 'full_name' => $name, 'role' => $role];
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        respond(['user' => publicUser($user)], 201);
    }

    if ($action === 'login') {
        $password = (string) ($input['password'] ?? '');
        $role = (string) ($input['role'] ?? '');
        $identifier = parseIdentifier((string) ($input['email'] ?? ''));
        if ($role !== '' && !in_array($role, LOGIN_ROLES, true)) {
            respond(['error' => 'Choose a valid account role.'], 422);
        }
        if ($identifier === null) {
            respond(['error' => 'Enter the email address or mobile number you registered with.'], 422);
        }
        [$email, $phone] = $identifier;
        $statement = $email !== null
            ? $pdo->prepare('SELECT id, full_name, role, password_hash, is_active FROM users WHERE email = ? LIMIT 1')
            : $pdo->prepare('SELECT id, full_name, role, password_hash, is_active FROM users WHERE phone = ? LIMIT 1');
        $statement->execute([$email ?? $phone]);
        $user = $statement->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            respond(['error' => 'Email/mobile or password is incorrect.'], 401);
        }
        if ($role !== '' && $user['role'] !== $role) {
            respond(['error' => 'This account is registered as ' . ucwords(strtolower(roleLabel($user['role']))) . '. Choose that role to sign in.'], 403);
        }
        if (!$user['is_active']) {
            respond(['error' => 'This account has been deactivated by an administrator.'], 403);
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        respond(['user' => publicUser($user)]);
    }

    if ($action === 'forgot_request') {
        ensureResetSchema($pdo);
        ensureResetRequestTable($pdo);
        $identifier = parseIdentifier((string) ($input['email'] ?? ''));
        if ($identifier === null) {
            respond(['error' => 'Enter the email address or mobile number you registered with.'], 422);
        }
        [$email, $phone] = $identifier;
        $byEmail = $email !== null && smtpConfigured();
        // Same answer whether or not the account exists, so the form cannot be used to discover accounts.
        $generic = $byEmail
            ? ['ok' => true, 'method' => 'email', 'message' => 'If an account with that email exists, a 6-digit code has been sent. It expires in 15 minutes.']
            : ['ok' => true, 'method' => 'admin', 'message' => 'Your request has been sent to the administrator. Ask them for your 6-digit reset code, then enter it below.'];

        $statement = $email !== null
            ? $pdo->prepare('SELECT id, full_name FROM users WHERE email = ? AND is_active = TRUE LIMIT 1')
            : $pdo->prepare('SELECT id, full_name FROM users WHERE phone = ? AND is_active = TRUE LIMIT 1');
        $statement->execute([$email ?? $phone]);
        $user = $statement->fetch();
        if (!$user) {
            respond($generic);
        }
        $userId = (int) $user['id'];

        if (!$byEmail) {
            // No email available: queue the request for an administrator (one pending request per user).
            $pending = $pdo->prepare("SELECT id FROM password_reset_requests WHERE user_id = ? AND status = 'pending' LIMIT 1");
            $pending->execute([$userId]);
            if ($pending->fetch()) {
                $pdo->prepare("UPDATE password_reset_requests SET created_at = NOW(6) WHERE user_id = ? AND status = 'pending'")->execute([$userId]);
            } else {
                $pdo->prepare('INSERT INTO password_reset_requests (user_id) VALUES (?)')->execute([$userId]);
            }
            respond($generic);
        }

        $recent = $pdo->prepare('SELECT COUNT(*) FROM password_reset_tokens WHERE user_id = ? AND created_at > (NOW(6) - INTERVAL 1 HOUR)');
        $recent->execute([$userId]);
        if ((int) $recent->fetchColumn() >= RESET_MAX_REQUESTS_PER_HOUR) {
            respond(['error' => 'Too many reset requests. Please wait an hour and try again.'], 429);
        }
        [$code, $tokenId] = issueResetCode($pdo, $userId, RESET_CODE_MINUTES);

        $body = "Hello {$user['full_name']},\n\n"
            . "Your PharmaVerify password reset code is: {$code}\n\n"
            . 'It expires in ' . RESET_CODE_MINUTES . " minutes. If you did not ask to reset your password, you can ignore this email.\n\n"
            . "----\n\n"
            . "আপনার PharmaVerify পাসওয়ার্ড রিসেট কোড: {$code}\n"
            . 'কোডটির মেয়াদ ' . RESET_CODE_MINUTES . " মিনিট। আপনি অনুরোধ না করে থাকলে এই ইমেইলটি উপেক্ষা করুন।\n\n"
            . "— PharmaVerify";
        try {
            sendMail($email, 'PharmaVerify password reset code: ' . $code, $body);
        } catch (Throwable $error) {
            // Email failed: fall back to the administrator queue so the user is not stuck.
            error_log('PharmaVerify reset email failed: ' . $error->getMessage());
            $pdo->prepare('DELETE FROM password_reset_tokens WHERE id = ?')->execute([$tokenId]);
            $pdo->prepare('INSERT INTO password_reset_requests (user_id) VALUES (?)')->execute([$userId]);
            respond(['ok' => true, 'method' => 'admin', 'message' => 'Your request has been sent to the administrator. Ask them for your 6-digit reset code, then enter it below.']);
        }
        respond($generic);
    }

    if ($action === 'forgot_reset') {
        ensureResetSchema($pdo);
        $identifier = parseIdentifier((string) ($input['email'] ?? ''));
        $code = preg_replace('/\D/', '', (string) ($input['code'] ?? ''));
        $newPassword = (string) ($input['new_password'] ?? '');
        $invalid = 'The code is invalid or has expired. Request a new code.';
        if ($identifier === null || strlen($code) !== 6) {
            respond(['error' => 'Enter your email or mobile number and the 6-digit reset code.'], 422);
        }
        if (strlen($newPassword) < 8) {
            respond(['error' => 'Use a new password with at least 8 characters.'], 422);
        }
        $statement = $identifier[0] !== null
            ? $pdo->prepare('SELECT id FROM users WHERE email = ? AND is_active = TRUE LIMIT 1')
            : $pdo->prepare('SELECT id FROM users WHERE phone = ? AND is_active = TRUE LIMIT 1');
        $statement->execute([$identifier[0] ?? $identifier[1]]);
        $user = $statement->fetch();
        if (!$user) {
            respond(['error' => $invalid], 400);
        }
        $userId = (int) $user['id'];
        $tokenStatement = $pdo->prepare(
            'SELECT id, token_hash, attempts FROM password_reset_tokens
             WHERE user_id = ? AND used_at IS NULL AND expires_at > NOW(6) ORDER BY id DESC LIMIT 1'
        );
        $tokenStatement->execute([$userId]);
        $token = $tokenStatement->fetch();
        if (!$token || (int) $token['attempts'] >= RESET_MAX_ATTEMPTS) {
            respond(['error' => $invalid], 400);
        }
        if (!hash_equals($token['token_hash'], resetCodeHash($userId, $code))) {
            $pdo->prepare('UPDATE password_reset_tokens SET attempts = attempts + 1 WHERE id = ?')->execute([$token['id']]);
            $left = RESET_MAX_ATTEMPTS - (int) $token['attempts'] - 1;
            if ($left <= 0) {
                $pdo->prepare('UPDATE password_reset_tokens SET used_at = NOW(6) WHERE id = ?')->execute([$token['id']]);
                respond(['error' => 'Too many wrong codes. Request a new code.'], 400);
            }
            respond(['error' => "The code is incorrect. {$left} attempts left."], 400);
        }
        $pdo->beginTransaction();
        $pdo->prepare('UPDATE users SET password_hash = ?, password_changed_at = CURRENT_TIMESTAMP(6) WHERE id = ?')
            ->execute([hashPassword($newPassword), $userId]);
        $pdo->prepare('UPDATE password_reset_tokens SET used_at = NOW(6) WHERE user_id = ? AND used_at IS NULL')->execute([$userId]);
        $pdo->commit();
        respond(['ok' => true, 'message' => 'Your password has been reset. Sign in with your new password.']);
    }

    if ($action === 'update_password') {
        if (empty($_SESSION['user_id'])) {
            respond(['error' => 'Sign in to change your password.'], 401);
        }
        $currentPassword = (string) ($input['current_password'] ?? '');
        $newPassword = (string) ($input['new_password'] ?? '');
        $statement = $pdo->prepare('SELECT password_hash FROM users WHERE id = ? AND is_active = TRUE');
        $statement->execute([$_SESSION['user_id']]);
        $user = $statement->fetch();
        if (!$user || !password_verify($currentPassword, $user['password_hash'])) {
            respond(['error' => 'Current password is incorrect.'], 401);
        }
        if (strlen($newPassword) < 8) {
            respond(['error' => 'Use a new password with at least 8 characters.'], 422);
        }
        if (hash_equals($currentPassword, $newPassword)) {
            respond(['error' => 'Choose a new password that is different from your current one.'], 422);
        }
        $statement = $pdo->prepare(
            'UPDATE users SET password_hash = ?, password_changed_at = CURRENT_TIMESTAMP WHERE id = ?'
        );
        $statement->execute([hashPassword($newPassword), $_SESSION['user_id']]);
        respond(['ok' => true]);
    }

    respond(['error' => 'Unknown action.'], 400);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        respond(['error' => 'An account with that email or mobile number already exists.'], 409);
    }
    error_log('PharmaVerify database error: ' . $error->getMessage());
    respond(['error' => 'The database request failed. Check the MySQL connection and schema.'], 503);
} catch (Throwable $error) {
    error_log('PharmaVerify API error: ' . $error->getMessage());
    respond(['error' => 'The server could not complete the request.'], 500);
}
