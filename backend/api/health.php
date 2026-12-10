<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $row = db()->query('SELECT DATABASE() AS database_name')->fetch();
    echo json_encode(['ok' => true, 'database' => $row['database_name']]);
} catch (Throwable $error) {
    error_log('PharmaVerify health check: ' . $error->getMessage());
    // Names of missing settings and the kind of failure only: never values, hosts or passwords.
    $missing = [];
    foreach (['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as $name) {
        if (envValue($name) === null) {
            $missing[] = $name;
        }
    }
    $message = $error->getMessage();
    $driverCode = $error instanceof PDOException ? (int) ($error->errorInfo[1] ?? 0) : 0;
    if (preg_match('/SQLSTATE\[\w+\] \[(\d+)\]/', $message, $match)) {
        $driverCode = (int) $match[1];
    }
    $reason = match (true) {
        $missing !== [] && !is_file(__DIR__ . '/config.local.php') => 'Some DB_* settings are missing.',
        $driverCode === 1045 => 'Access denied: check DB_USER and DB_PASSWORD.',
        $driverCode === 1049 => 'Unknown database: check DB_NAME, or import PharmaVerify.sql.',
        $driverCode === 2002 && stripos($message, 'getaddrinfo') !== false => 'Host not found: check DB_HOST.',
        $driverCode === 2002 && stripos($message, 'refused') !== false => 'Connection refused: check DB_HOST and DB_PORT.',
        $driverCode === 2002 && stripos($message, 'timed out') !== false => 'Connection timed out: check DB_HOST, DB_PORT and that the database is running.',
        stripos($message, 'SSL') !== false || stripos($message, 'certificate') !== false || stripos($message, 'TLS') !== false
            => 'TLS/SSL failed: check DB_SSL=true and DB_SSL_CA_CERT (the full ca.pem).',
        $driverCode === 3159 || stripos($message, 'insecure transport') !== false
            => 'The server requires TLS: set DB_SSL=true.',
        default => 'Connection failed (code ' . $driverCode . ').',
    };
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'error' => 'Database connection failed.',
        'reason' => $reason,
        'missing_settings' => $missing,
        'ssl_enabled' => filter_var(appConfig('db_ssl', false), FILTER_VALIDATE_BOOLEAN),
        'ca_cert_set' => trim((string) appConfig('db_ssl_ca_cert', '')) !== '',
        // Where the runtime exposes environment variables (yes/no only), to tell a missing
        // Vercel setting apart from a PHP runtime that hides variables.
        'env_check' => [
            'on_vercel' => envValue('VERCEL') !== null,
            'vercel_env' => envValue('VERCEL_ENV'),
            'db_host_in_getenv' => getenv('DB_HOST') !== false && getenv('DB_HOST') !== '',
            'db_host_in_server' => !empty($_SERVER['DB_HOST']),
            'db_host_in_env' => !empty($_ENV['DB_HOST']),
        ],
    ]);
}
