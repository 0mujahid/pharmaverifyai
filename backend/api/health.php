<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $row = db()->query('SELECT DATABASE() AS database_name')->fetch();
    echo json_encode(['ok' => true, 'database' => $row['database_name']]);
} catch (Throwable $error) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Database connection failed. Check the DB_* environment variables (or api/config.local.php locally).']);
}
