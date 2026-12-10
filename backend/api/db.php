<?php
declare(strict_types=1);

// Never print PHP errors into API responses (they break the JSON and expose server paths);
// anything not caught by an endpoint becomes a JSON error and goes to the server log.
ini_set('display_errors', '0');
set_exception_handler(static function (Throwable $error): void {
    error_log('PharmaVerify unhandled error: ' . $error->getMessage());
    if (!headers_sent()) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
    }
    $message = $error instanceof PDOException || str_contains($error->getMessage(), 'DB_')
        ? 'The database is not reachable. Check the DB_* environment variables in Vercel.'
        : 'The server could not complete the request.';
    echo json_encode(['error' => $message]);
});

/**
 * Settings come from environment variables first (Vercel: Project Settings > Environment Variables),
 * then from api/config.local.php for local development. Env names are the upper-case keys,
 * e.g. DB_HOST, SMTP_PASSWORD, ADMIN_REGISTRATION_CODE.
 */
function appConfig(string $key, mixed $default = null): mixed
{
    $env = envValue(strtoupper($key));
    if ($env !== null) {
        return $env;
    }
    return localConfig($key, $default);
}

/** An environment variable from getenv(), $_SERVER or $_ENV (PHP runtimes differ), or null if unset/empty. */
function envValue(string $name): ?string
{
    foreach ([getenv($name), $_SERVER[$name] ?? null, $_ENV[$name] ?? null] as $value) {
        if (is_string($value) && $value !== '') {
            return $value;
        }
    }
    return null;
}

/** A value from api/config.local.php only (ignores environment variables). */
function localConfig(string $key, mixed $default = null): mixed
{
    static $config = null;
    if ($config === null) {
        $configFile = __DIR__ . '/config.local.php';
        $config = is_file($configFile) ? (require $configFile) : [];
    }
    return $config[$key] ?? $default;
}

function db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    // DB_* env vars, or the older host/port/database/username/password keys in config.local.php.
    $host = appConfig('db_host', localConfig('host'));
    if (!$host) {
        throw new RuntimeException('Set the DB_* environment variables or create api/config.local.php.');
    }
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        $host,
        (int) appConfig('db_port', localConfig('port', 3306)),
        appConfig('db_name', localConfig('database', 'pharmaverify'))
    );

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];
    // Hosted MySQL (Aiven, TiDB Cloud, Railway...) usually requires TLS: set DB_SSL=true.
    // Providers with their own CA (Aiven): paste the ca.pem contents into DB_SSL_CA_CERT.
    if (filter_var(appConfig('db_ssl', false), FILTER_VALIDATE_BOOLEAN)) {
        $sslCa = appConfig('db_ssl_ca');
        $caPem = trim(str_replace('\n', "\n", (string) appConfig('db_ssl_ca_cert', '')));
        if (!$sslCa && $caPem !== '') {
            $sslCa = sys_get_temp_dir() . '/pharmaverify-db-ca-' . md5($caPem) . '.pem';
            if (!is_file($sslCa)) {
                file_put_contents($sslCa, $caPem . "\n");
            }
        }
        if (!$sslCa) {
            foreach (['/etc/pki/tls/certs/ca-bundle.crt', '/etc/ssl/certs/ca-certificates.crt', '/etc/ssl/cert.pem'] as $candidate) {
                if (is_file($candidate)) {
                    $sslCa = $candidate;
                    break;
                }
            }
        }
        $caOption = class_exists('Pdo\Mysql') ? \Pdo\Mysql::ATTR_SSL_CA : PDO::MYSQL_ATTR_SSL_CA;
        $options[$caOption] = $sslCa;
    }

    $connection = new PDO(
        $dsn,
        (string) appConfig('db_user', localConfig('username', '')),
        (string) appConfig('db_password', localConfig('password', '')),
        $options
    );

    return $connection;
}

function isHttpsRequest(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

/**
 * Keeps PHP sessions in MySQL. Serverless functions (Vercel) do not share a disk between
 * requests, so file-based sessions would log users out at random.
 */
final class DatabaseSessionHandler implements SessionHandlerInterface
{
    public function __construct(private PDO $pdo, private int $lifetime)
    {
        $pdo->exec("CREATE TABLE IF NOT EXISTS php_sessions (
            id VARCHAR(128) NOT NULL PRIMARY KEY,
            data MEDIUMBLOB NOT NULL,
            expires_at INT UNSIGNED NOT NULL,
            INDEX idx_php_sessions_expires (expires_at)
        ) ENGINE=InnoDB");
    }

    public function open(string $path, string $name): bool
    {
        return true;
    }

    public function close(): bool
    {
        return true;
    }

    public function read(string $id): string|false
    {
        $statement = $this->pdo->prepare('SELECT data FROM php_sessions WHERE id = ? AND expires_at > ?');
        $statement->execute([$id, time()]);
        $data = $statement->fetchColumn();
        return $data === false ? '' : (string) $data;
    }

    public function write(string $id, string $data): bool
    {
        $statement = $this->pdo->prepare('REPLACE INTO php_sessions (id, data, expires_at) VALUES (?, ?, ?)');
        return $statement->execute([$id, $data, time() + $this->lifetime]);
    }

    public function destroy(string $id): bool
    {
        return $this->pdo->prepare('DELETE FROM php_sessions WHERE id = ?')->execute([$id]);
    }

    public function gc(int $max_lifetime): int|false
    {
        $statement = $this->pdo->prepare('DELETE FROM php_sessions WHERE expires_at < ?');
        $statement->execute([time()]);
        return $statement->rowCount();
    }
}

function sessionStart(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('pharmaverify_session');
    $sessionLifetime = 14 * 24 * 60 * 60;
    ini_set('session.gc_maxlifetime', (string) $sessionLifetime);
    // Database sessions on Vercel (VERCEL is set automatically there) or when SESSION_DRIVER=database.
    if (envValue('VERCEL') !== null || appConfig('session_driver') === 'database') {
        session_set_save_handler(new DatabaseSessionHandler(db(), $sessionLifetime), true);
    }
    session_set_cookie_params([
        'lifetime' => $sessionLifetime,
        'httponly' => true,
        'secure' => isHttpsRequest(),
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_start();
}

/** Upgrades the users table so accounts can sign up with an email or a mobile number. */
function ensureUserSchema(PDO $pdo): void
{
    $phone = $pdo->query("SHOW COLUMNS FROM users LIKE 'phone'")->fetchAll();
    if (!$phone) {
        $pdo->exec('ALTER TABLE users MODIFY email VARCHAR(254) NULL');
        $pdo->exec('ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL AFTER email, ADD UNIQUE KEY uq_users_phone (phone)');
    }
}

const ROLE_LABELS = [
    'consumer' => 'CONSUMER',
    'pharmacist' => 'PHARMACIST',
    'regulator' => 'DRUG OFFICER',
    'manufacturer' => 'MANUFACTURER',
    'admin' => 'ADMIN',
];

function roleLabel(string $role): string
{
    return ROLE_LABELS[$role] ?? strtoupper($role);
}

/** Stores the uploaded package photo for each saved scan (one image per verification log). */
function ensureScanImageTable(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS scan_images (
        verification_log_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
        mime_type VARCHAR(40) NOT NULL,
        width INT UNSIGNED NOT NULL,
        height INT UNSIGNED NOT NULL,
        byte_size INT UNSIGNED NOT NULL,
        image_data MEDIUMBLOB NOT NULL,
        created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT fk_scan_image_log FOREIGN KEY (verification_log_id) REFERENCES verification_logs(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

const MAX_SCAN_IMAGE_BYTES = 6 * 1024 * 1024;

/**
 * Decodes and checks a JPEG/PNG/WebP data: URL.
 * Returns ['bytes' => ..., 'mime' => ..., 'width' => ..., 'height' => ...] or an error message string.
 */
function decodeImageDataUrl(string $dataUrl, int $maxBytes): array|string
{
    if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', $dataUrl, $match)) {
        return 'Unsupported image format.';
    }
    $bytes = base64_decode(substr($dataUrl, strlen($match[0])), true);
    if ($bytes === false || $bytes === '') {
        return 'The image data could not be read.';
    }
    if (strlen($bytes) > $maxBytes) {
        return sprintf('The image is larger than %d MB.', (int) ceil($maxBytes / 1048576));
    }
    $info = @getimagesizefromstring($bytes);
    if (!$info || !in_array($info['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
        return 'The file is not a valid image.';
    }
    return ['bytes' => $bytes, 'mime' => $info['mime'], 'width' => (int) $info[0], 'height' => (int) $info[1]];
}

/** Validates a data: URL and saves it as the photo for a scan. Returns null on success or an error message. */
function saveScanImage(PDO $pdo, int $logId, string $dataUrl): ?string
{
    $image = decodeImageDataUrl($dataUrl, MAX_SCAN_IMAGE_BYTES);
    if (is_string($image)) {
        return $image;
    }
    $statement = $pdo->prepare(
        'REPLACE INTO scan_images (verification_log_id, mime_type, width, height, byte_size, image_data) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $statement->bindValue(1, $logId, PDO::PARAM_INT);
    $statement->bindValue(2, $image['mime']);
    $statement->bindValue(3, $image['width'], PDO::PARAM_INT);
    $statement->bindValue(4, $image['height'], PDO::PARAM_INT);
    $statement->bindValue(5, strlen($image['bytes']), PDO::PARAM_INT);
    $statement->bindValue(6, $image['bytes'], PDO::PARAM_LOB);
    $statement->execute();
    return null;
}

/**
 * Splits the "Email or Mobile" field into [email, phone]; exactly one is non-null.
 * Mobile numbers keep an optional leading + and 8–15 digits (spaces and dashes are ignored).
 */
function parseIdentifier(string $raw): ?array
{
    $raw = trim($raw);
    if (filter_var($raw, FILTER_VALIDATE_EMAIL)) {
        return [strtolower($raw), null];
    }
    $phone = preg_replace('/[\s\-().]/', '', $raw);
    if (preg_match('/^\+?\d{8,15}$/', $phone)) {
        return [null, $phone];
    }
    return null;
}

function hashPassword(string $password): string
{
    return password_hash($password, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT);
}

/** Profile pictures, one per user. */
function ensureAvatarTable(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS user_avatars (
        user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
        mime_type VARCHAR(40) NOT NULL,
        byte_size INT UNSIGNED NOT NULL,
        image_data MEDIUMBLOB NOT NULL,
        updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        CONSTRAINT fk_avatar_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** A value that changes whenever the user's picture changes (used to refresh cached images); null if none. */
function avatarVersion(PDO $pdo, int $userId): ?string
{
    ensureAvatarTable($pdo);
    $statement = $pdo->prepare('SELECT UNIX_TIMESTAMP(updated_at) FROM user_avatars WHERE user_id = ?');
    $statement->execute([$userId]);
    $value = $statement->fetchColumn();
    return $value === false ? null : str_replace('.', '', (string) $value);
}

/** Reset codes for "Forgot password": adds the wrong-attempt counter if it is missing. */
function ensureResetSchema(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        token_hash BINARY(32) NOT NULL UNIQUE,
        expires_at TIMESTAMP(6) NOT NULL,
        used_at TIMESTAMP(6) NULL,
        attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
        created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT fk_reset_token_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_reset_user (user_id)
    ) ENGINE=InnoDB");
    if (!$pdo->query("SHOW COLUMNS FROM password_reset_tokens LIKE 'attempts'")->fetchAll()) {
        $pdo->exec('ALTER TABLE password_reset_tokens ADD COLUMN attempts TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER used_at');
    }
}

/** "Forgot password" requests waiting for an administrator (used when email is not set up). */
function ensureResetRequestTable(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS password_reset_requests (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        status ENUM('pending', 'code_issued') NOT NULL DEFAULT 'pending',
        handled_by BIGINT UNSIGNED NULL,
        handled_at TIMESTAMP(6) NULL,
        created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT fk_reset_request_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_reset_request_admin FOREIGN KEY (handled_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_reset_request_status (status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function resetCodeHash(int $userId, string $code): string
{
    return hash('sha256', $userId . ':' . $code, true);
}

/**
 * Creates a new 6-digit reset code for a user, cancelling any earlier unused code.
 * Returns [code, token id].
 */
function issueResetCode(PDO $pdo, int $userId, int $minutes): array
{
    ensureResetSchema($pdo);
    $code = sprintf('%06d', random_int(0, 999999));
    $pdo->prepare('UPDATE password_reset_tokens SET used_at = NOW(6) WHERE user_id = ? AND used_at IS NULL')->execute([$userId]);
    $pdo->prepare('DELETE FROM password_reset_tokens WHERE user_id = ? AND created_at < (NOW(6) - INTERVAL 1 DAY)')->execute([$userId]);
    $insert = $pdo->prepare(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, NOW(6) + INTERVAL ' . (int) $minutes . ' MINUTE)'
    );
    try {
        $insert->execute([$userId, resetCodeHash($userId, $code)]);
    } catch (PDOException $error) {
        // Same code as an earlier one today: clear this user's history and store it again.
        $pdo->prepare('DELETE FROM password_reset_tokens WHERE user_id = ?')->execute([$userId]);
        $insert->execute([$userId, resetCodeHash($userId, $code)]);
    }
    return [$code, (int) $pdo->lastInsertId()];
}
