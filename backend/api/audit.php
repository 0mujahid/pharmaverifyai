<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

sessionStart();

function auditRespond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function ensureAuditTable(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS verification_logs (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NULL,
        image_name VARCHAR(255) NOT NULL,
        batch_number VARCHAR(120) NULL,
        status ENUM('AUTHENTIC', 'COUNTERFEIT') NOT NULL,
        label_1_score DECIMAL(8,7) NOT NULL,
        authentic_probability DECIMAL(8,7) NOT NULL,
        counterfeit_probability DECIMAL(8,7) NOT NULL,
        threshold_value DECIMAL(4,3) NOT NULL DEFAULT 0.500,
        created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        INDEX idx_verification_created (created_at),
        INDEX idx_verification_status (status),
        INDEX idx_verification_user_created (user_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $columns = $pdo->query("SHOW COLUMNS FROM verification_logs LIKE 'user_id'")->fetchAll();
    if (!$columns) {
        $pdo->exec('ALTER TABLE verification_logs ADD COLUMN user_id BIGINT UNSIGNED NULL AFTER id');
    }
    $batchColumns = $pdo->query("SHOW COLUMNS FROM verification_logs LIKE 'batch_number'")->fetchAll();
    if (!$batchColumns) {
        $pdo->exec('ALTER TABLE verification_logs ADD COLUMN batch_number VARCHAR(120) NULL AFTER image_name');
    }
    $indexes = $pdo->query("SHOW INDEX FROM verification_logs WHERE Key_name = 'idx_verification_user_created'")->fetchAll();
    if (!$indexes) {
        $pdo->exec('ALTER TABLE verification_logs ADD INDEX idx_verification_user_created (user_id, created_at)');
    }
}

function publicLog(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'image_name' => $row['image_name'],
        'batch_number' => $row['batch_number'] ?? null,
        'status' => $row['status'],
        'label_1_score' => (float) $row['label_1_score'],
        'authentic_probability' => (float) $row['authentic_probability'],
        'counterfeit_probability' => (float) $row['counterfeit_probability'],
        'threshold' => (float) $row['threshold_value'],
        'created_at' => $row['created_at'],
        'user_name' => $row['user_name'] ?? null,
        'has_image' => (bool) ($row['has_image'] ?? false),
    ];
}

try {
    $pdo = db();
    ensureAuditTable($pdo);
    ensureScanImageTable($pdo);

    $userId = (int) ($_SESSION['user_id'] ?? 0);
    if ($userId < 1) {
        auditRespond(['error' => 'Sign in to view or save verification history.'], 401);
    }
    $userStatement = $pdo->prepare('SELECT id, role FROM users WHERE id = ? AND is_active = TRUE');
    $userStatement->execute([$userId]);
    $currentUser = $userStatement->fetch();
    if (!$currentUser) {
        $_SESSION = [];
        session_destroy();
        auditRespond(['error' => 'Your session has expired. Sign in again.'], 401);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $canViewAllScans = in_array($currentUser['role'], ['regulator', 'admin'], true);
        if (($_GET['count_only'] ?? '') === '1') {
            if ($canViewAllScans) {
                $countStatement = $pdo->query('SELECT COUNT(*) FROM verification_logs');
            } else {
                $countStatement = $pdo->prepare('SELECT COUNT(*) FROM verification_logs WHERE user_id = ?');
                $countStatement->execute([$userId]);
            }
            auditRespond(['total_count' => (int) $countStatement->fetchColumn()]);
        }

        if ($canViewAllScans) {
            $statement = $pdo->query(
                'SELECT v.id, v.user_id, v.image_name, v.batch_number, v.status, v.label_1_score, v.authentic_probability,
                        v.counterfeit_probability, v.threshold_value, v.created_at,
                        u.full_name AS user_name, (i.verification_log_id IS NOT NULL) AS has_image
                 FROM verification_logs v
                 LEFT JOIN users u ON u.id = v.user_id
                 LEFT JOIN scan_images i ON i.verification_log_id = v.id
                 ORDER BY v.id DESC LIMIT 500'
            );
            $countStatement = $pdo->query('SELECT COUNT(*) FROM verification_logs');
        } else {
            $statement = $pdo->prepare(
                'SELECT v.id, v.user_id, v.image_name, v.batch_number, v.status, v.label_1_score, v.authentic_probability,
                        v.counterfeit_probability, v.threshold_value, v.created_at,
                        NULL AS user_name, (i.verification_log_id IS NOT NULL) AS has_image
                 FROM verification_logs v
                 LEFT JOIN scan_images i ON i.verification_log_id = v.id
                 WHERE v.user_id = ? ORDER BY v.id DESC LIMIT 500'
            );
            $statement->execute([$userId]);
            $countStatement = $pdo->prepare('SELECT COUNT(*) FROM verification_logs WHERE user_id = ?');
            $countStatement->execute([$userId]);
        }
        auditRespond([
            'logs' => array_map('publicLog', $statement->fetchAll()),
            'total_count' => (int) $countStatement->fetchColumn(),
        ]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        auditRespond(['error' => 'Method not allowed.'], 405);
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        auditRespond(['error' => 'Invalid request body.'], 400);
    }

    $imageName = basename(trim((string) ($input['image_name'] ?? '')));
    $batchNumber = trim((string) ($input['batch_number'] ?? ''));
    $batchNumber = $batchNumber === '' ? null : mb_substr($batchNumber, 0, 120);
    $score = $input['label_1_score'] ?? null;
    if ($imageName === '' || mb_strlen($imageName) > 255 || !is_numeric($score)) {
        auditRespond(['error' => 'Image name and label score are required.'], 422);
    }

    $score = (float) $score;
    $threshold = 0.5;
    if (!is_finite($score) || $score < 0 || $score > 1) {
        auditRespond(['error' => 'The model score must be between 0 and 1.'], 422);
    }

    // The model owner confirmed label 1 is AUTHENTIC.
    $authenticProbability = $score;
    $counterfeitProbability = 1 - $score;
    $status = $authenticProbability >= $threshold ? 'AUTHENTIC' : 'COUNTERFEIT';

    $statement = $pdo->prepare(
        'INSERT INTO verification_logs
            (user_id, image_name, batch_number, status, label_1_score, authentic_probability, counterfeit_probability, threshold_value)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $statement->execute([
        $userId,
        $imageName,
        $batchNumber,
        $status,
        $score,
        $authenticProbability,
        $counterfeitProbability,
        $threshold,
    ]);

    $select = $pdo->prepare(
        'SELECT id, user_id, image_name, batch_number, status, label_1_score, authentic_probability,
                counterfeit_probability, threshold_value, created_at
         FROM verification_logs WHERE id = ?'
    );
    $logId = (int) $pdo->lastInsertId();
    $imageError = null;
    if (is_string($input['image_data'] ?? null) && $input['image_data'] !== '') {
        $imageError = saveScanImage($pdo, $logId, $input['image_data']);
    }
    $select->execute([$logId]);
    $log = $select->fetch();
    $log['has_image'] = $imageError === null && !empty($input['image_data']);
    auditRespond(['log' => publicLog($log), 'image_error' => $imageError], 201);
} catch (Throwable $error) {
    error_log('PharmaVerify audit log error: ' . $error->getMessage());
    auditRespond(['error' => 'Could not save or load scan history. Check the database connection.'], 503);
}
