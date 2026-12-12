<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

sessionStart();

function incidentRespond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function ensureIncidentTable(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS incident_reports (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        reporter_user_id BIGINT UNSIGNED NOT NULL,
        verification_log_id BIGINT UNSIGNED NULL,
        location VARCHAR(180) NOT NULL,
        notes TEXT NOT NULL,
        image_name VARCHAR(255) NULL,
        batch_number VARCHAR(120) NULL,
        model_status ENUM('AUTHENTIC', 'COUNTERFEIT') NULL,
        model_confidence DECIMAL(8,7) NULL,
        review_status ENUM('open', 'reviewing', 'resolved', 'dismissed') NOT NULL DEFAULT 'open',
        review_notes TEXT NULL,
        reviewed_by BIGINT UNSIGNED NULL,
        reviewed_at TIMESTAMP(6) NULL,
        created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        INDEX idx_incident_reporter_created (reporter_user_id, created_at),
        INDEX idx_incident_review_created (review_status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function publicIncident(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'verification_log_id' => $row['verification_log_id'] === null ? null : (int) $row['verification_log_id'],
        'has_image' => (bool) $row['has_image'],
        'location' => $row['location'],
        'notes' => $row['notes'],
        'image_name' => $row['image_name'],
        'batch_number' => $row['batch_number'],
        'model_status' => $row['model_status'],
        'model_confidence' => $row['model_confidence'] === null ? null : (float) $row['model_confidence'],
        'review_status' => $row['review_status'],
        'review_notes' => $row['review_notes'],
        'reviewer_name' => $row['reviewer_name'],
        'reporter_name' => $row['reporter_name'],
        'reporter_role' => $row['reporter_role'] === null ? '—' : roleLabel((string) $row['reporter_role']),
        'created_at' => $row['created_at'],
        'reviewed_at' => $row['reviewed_at'],
    ];
}

function incidentSelect(): string
{
    return "SELECT r.id, r.verification_log_id, (img.verification_log_id IS NOT NULL) AS has_image, r.location, r.notes, r.image_name, r.batch_number, r.model_status,
                   r.model_confidence, r.review_status, r.review_notes, r.created_at, r.reviewed_at,
                   COALESCE(reporter.full_name, 'Deleted user') AS reporter_name, reporter.role AS reporter_role,
                   reviewer.full_name AS reviewer_name
            FROM incident_reports r
            LEFT JOIN users reporter ON reporter.id = r.reporter_user_id
            LEFT JOIN users reviewer ON reviewer.id = r.reviewed_by
            LEFT JOIN scan_images img ON img.verification_log_id = r.verification_log_id";
}

try {
    $pdo = db();
    ensureIncidentTable($pdo);
    ensureScanImageTable($pdo);

    $userId = (int) ($_SESSION['user_id'] ?? 0);
    if ($userId < 1) {
        incidentRespond(['error' => 'Sign in to submit or view incident reports.'], 401);
    }
    $userStatement = $pdo->prepare('SELECT id, role FROM users WHERE id = ? AND is_active = TRUE');
    $userStatement->execute([$userId]);
    $user = $userStatement->fetch();
    if (!$user) {
        $_SESSION = [];
        session_destroy();
        incidentRespond(['error' => 'Your session has expired. Sign in again.'], 401);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $canViewAllReports = in_array($user['role'], ['regulator', 'admin'], true);
        if (($_GET['counterfeit_map'] ?? '') === '1') {
            if ($canViewAllReports) {
                $mapStatement = $pdo->query(
                    "SELECT location, created_at FROM incident_reports
                     WHERE model_status = 'COUNTERFEIT' ORDER BY id DESC LIMIT 500"
                );
            } else {
                $mapStatement = $pdo->prepare(
                    "SELECT location, created_at FROM incident_reports
                     WHERE reporter_user_id = ? AND model_status = 'COUNTERFEIT'
                     ORDER BY id DESC LIMIT 500"
                );
                $mapStatement->execute([$userId]);
            }
            incidentRespond(['counterfeit_reports' => $mapStatement->fetchAll()]);
        }
        if (($_GET['count_only'] ?? '') === '1') {
            if ($canViewAllReports) {
                $countStatement = $pdo->query('SELECT COUNT(*) FROM incident_reports');
                $counterfeitLotStatement = $pdo->query(
                    "SELECT COUNT(DISTINCT COALESCE(NULLIF(TRIM(batch_number), ''), CONCAT('report:', id)))
                     FROM incident_reports WHERE model_status = 'COUNTERFEIT'"
                );
            } else {
                $countStatement = $pdo->prepare('SELECT COUNT(*) FROM incident_reports WHERE reporter_user_id = ?');
                $countStatement->execute([$userId]);
                $counterfeitLotStatement = $pdo->prepare(
                    "SELECT COUNT(DISTINCT COALESCE(NULLIF(TRIM(batch_number), ''), CONCAT('report:', id)))
                     FROM incident_reports WHERE reporter_user_id = ? AND model_status = 'COUNTERFEIT'"
                );
                $counterfeitLotStatement->execute([$userId]);
            }
            incidentRespond([
                'total_count' => (int) $countStatement->fetchColumn(),
                'counterfeit_lot_count' => (int) $counterfeitLotStatement->fetchColumn(),
            ]);
        }

        if ($canViewAllReports) {
            $statement = $pdo->query(incidentSelect() . ' ORDER BY r.id DESC LIMIT 300');
            $countStatement = $pdo->query('SELECT COUNT(*) FROM incident_reports');
            $counterfeitLotStatement = $pdo->query(
                "SELECT COUNT(DISTINCT COALESCE(NULLIF(TRIM(batch_number), ''), CONCAT('report:', id)))
                 FROM incident_reports WHERE model_status = 'COUNTERFEIT'"
            );
        } else {
            $statement = $pdo->prepare(incidentSelect() . ' WHERE r.reporter_user_id = ? ORDER BY r.id DESC LIMIT 100');
            $statement->execute([$userId]);
            $countStatement = $pdo->prepare('SELECT COUNT(*) FROM incident_reports WHERE reporter_user_id = ?');
            $countStatement->execute([$userId]);
            $counterfeitLotStatement = $pdo->prepare(
                "SELECT COUNT(DISTINCT COALESCE(NULLIF(TRIM(batch_number), ''), CONCAT('report:', id)))
                 FROM incident_reports WHERE reporter_user_id = ? AND model_status = 'COUNTERFEIT'"
            );
            $counterfeitLotStatement->execute([$userId]);
        }
        incidentRespond([
            'reports' => array_map('publicIncident', $statement->fetchAll()),
            'total_count' => (int) $countStatement->fetchColumn(),
            'counterfeit_lot_count' => (int) $counterfeitLotStatement->fetchColumn(),
        ]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        incidentRespond(['error' => 'Method not allowed.'], 405);
    }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        incidentRespond(['error' => 'Invalid request body.'], 400);
    }

    if (($input['action'] ?? 'create') === 'review') {
        if (!in_array($user['role'], ['regulator', 'admin'], true)) {
            incidentRespond(['error' => 'Only Drug Officers and Admins can update incident review status.'], 403);
        }
        $reportId = filter_var($input['report_id'] ?? null, FILTER_VALIDATE_INT);
        $status = (string) ($input['review_status'] ?? '');
        $allowedStatuses = ['open', 'reviewing', 'resolved', 'dismissed'];
        if (!$reportId || !in_array($status, $allowedStatuses, true)) {
            incidentRespond(['error' => 'Choose a valid report and review status.'], 422);
        }
        $reviewNotes = trim((string) ($input['review_notes'] ?? ''));
        if (mb_strlen($reviewNotes) > 4000) {
            incidentRespond(['error' => 'Review notes must be 4,000 characters or fewer.'], 422);
        }
        $update = $pdo->prepare(
            'UPDATE incident_reports SET review_status = ?, review_notes = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP(6) WHERE id = ?'
        );
        $update->execute([$status, $reviewNotes === '' ? null : $reviewNotes, $userId, $reportId]);
        if ($update->rowCount() === 0) {
            $exists = $pdo->prepare('SELECT id FROM incident_reports WHERE id = ?');
            $exists->execute([$reportId]);
            if (!$exists->fetch()) {
                incidentRespond(['error' => 'Incident report not found.'], 404);
            }
        }
        incidentRespond(['ok' => true]);
    }

    $location = trim((string) ($input['location'] ?? ''));
    $notes = trim((string) ($input['notes'] ?? ''));
    if ($location === '' || mb_strlen($location) > 180) {
        incidentRespond(['error' => 'Enter a location of 180 characters or fewer.'], 422);
    }
    if (mb_strlen($notes) < 10 || mb_strlen($notes) > 4000) {
        incidentRespond(['error' => 'Describe the concern in 10 to 4,000 characters.'], 422);
    }

    $verificationLogId = filter_var($input['verification_log_id'] ?? null, FILTER_VALIDATE_INT);
    $imageName = null;
    $batchNumber = null;
    $modelStatus = null;
    $modelConfidence = null;
    if ($verificationLogId) {
        $scan = $pdo->prepare(
            'SELECT image_name, batch_number, status, authentic_probability, counterfeit_probability
             FROM verification_logs WHERE id = ? AND user_id = ?'
        );
        $scan->execute([$verificationLogId, $userId]);
        $scanRow = $scan->fetch();
        if (!$scanRow) {
            incidentRespond(['error' => 'The linked scan was not found in your account. You can still submit the report without attaching it.'], 422);
        }
        $imageName = $scanRow['image_name'];
        $batchNumber = $scanRow['batch_number'];
        $modelStatus = $scanRow['status'];
        $modelConfidence = $modelStatus === 'AUTHENTIC'
            ? $scanRow['authentic_probability']
            : $scanRow['counterfeit_probability'];
    }

    $insert = $pdo->prepare(
        'INSERT INTO incident_reports
            (reporter_user_id, verification_log_id, location, notes, image_name, batch_number, model_status, model_confidence)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $insert->execute([
        $userId,
        $verificationLogId ?: null,
        $location,
        $notes,
        $imageName,
        $batchNumber,
        $modelStatus,
        $modelConfidence,
    ]);
    incidentRespond(['ok' => true, 'report_id' => (int) $pdo->lastInsertId()], 201);
} catch (Throwable $error) {
    error_log('PharmaVerify incident report error: ' . $error->getMessage());
    incidentRespond(['error' => 'Could not save or load incident reports. Check the database connection.'], 503);
}
