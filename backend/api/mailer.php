<?php
declare(strict_types=1);

/**
 * Minimal SMTP sender (no extra libraries). Supports STARTTLS (port 587), implicit TLS (port 465)
 * and plain connections, with AUTH LOGIN. Settings come from api/config.local.php:
 *
 *   'smtp_host' => 'smtp.gmail.com', 'smtp_port' => 587, 'smtp_secure' => 'tls',   // 'tls' | 'ssl' | 'none'
 *   'smtp_username' => 'you@gmail.com', 'smtp_password' => 'Gmail App Password',
 *   'mail_from' => 'you@gmail.com', 'mail_from_name' => 'PharmaVerify',
 */

function smtpSettings(): array
{
    return [
        'host' => trim((string) appConfig('smtp_host', '')),
        'port' => (int) appConfig('smtp_port', 587),
        'secure' => strtolower((string) appConfig('smtp_secure', 'tls')),
        'username' => (string) appConfig('smtp_username', ''),
        // Google shows App Passwords as 'abcd efgh ijkl mnop'; the spaces are not part of the password.
        'password' => preg_replace('/\s+/', '', (string) appConfig('smtp_password', '')),
        'from' => trim((string) appConfig('mail_from', appConfig('smtp_username', ''))),
        'from_name' => (string) appConfig('mail_from_name', 'PharmaVerify'),
    ];
}

function smtpConfigured(?array $smtp = null): bool
{
    $smtp ??= smtpSettings();
    return $smtp['host'] !== ''
        && filter_var($smtp['from'], FILTER_VALIDATE_EMAIL) !== false
        && ($smtp['username'] === '' || $smtp['password'] !== '');
}

/** Sends a plain-text UTF-8 email. Throws RuntimeException with the SMTP reply on failure. */
function sendMail(string $to, string $subject, string $body, ?array $smtp = null): void
{
    $smtp ??= smtpSettings();
    if (!smtpConfigured($smtp)) {
        throw new RuntimeException('SMTP is not configured.');
    }
    $remote = ($smtp['secure'] === 'ssl' ? 'ssl://' : 'tcp://') . $smtp['host'] . ':' . $smtp['port'];
    $context = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true]]);
    $socket = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        throw new RuntimeException("Could not connect to {$smtp['host']}:{$smtp['port']} ($errstr).");
    }
    stream_set_timeout($socket, 20);

    $read = function () use ($socket): array {
        $lines = '';
        while (($line = fgets($socket, 1024)) !== false) {
            $lines .= $line;
            if (strlen($line) < 4 || $line[3] !== '-') {
                break;
            }
        }
        return [(int) substr($lines, 0, 3), trim($lines)];
    };
    $command = function (string $line, array $expect) use ($socket, $read): string {
        fwrite($socket, $line . "\r\n");
        [$code, $reply] = $read();
        if (!in_array($code, $expect, true)) {
            $shown = str_starts_with($line, 'AUTH') || strlen($line) > 60 ? strtok($line, ' ') : $line;
            throw new RuntimeException("SMTP error after {$shown}: {$reply}");
        }
        return $reply;
    };

    try {
        [$code, $greeting] = $read();
        if ($code !== 220) {
            throw new RuntimeException("SMTP greeting failed: {$greeting}");
        }
        $hostname = gethostname() ?: 'localhost';
        $command("EHLO {$hostname}", [250]);
        if ($smtp['secure'] === 'tls') {
            $command('STARTTLS', [220]);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) {
                throw new RuntimeException('Could not start TLS encryption with the mail server.');
            }
            $command("EHLO {$hostname}", [250]);
        }
        if ($smtp['username'] !== '') {
            $command('AUTH LOGIN', [334]);
            $command(base64_encode($smtp['username']), [334]);
            $command(base64_encode($smtp['password']), [235]);
        }
        $command('MAIL FROM:<' . $smtp['from'] . '>', [250]);
        $command('RCPT TO:<' . $to . '>', [250, 251]);
        $command('DATA', [354]);

        $encode = fn(string $text) => '=?UTF-8?B?' . base64_encode($text) . '?=';
        $headers = [
            'Date: ' . date('r'),
            'From: ' . $encode($smtp['from_name']) . ' <' . $smtp['from'] . '>',
            'To: <' . $to . '>',
            'Subject: ' . $encode($subject),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (explode('@', $smtp['from'])[1] ?? 'pharmaverify.local') . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];
        $message = implode("\r\n", $headers) . "\r\n\r\n" . rtrim(chunk_split(base64_encode($body), 76, "\r\n")) . "\r\n.";
        $command($message, [250]);
        $command('QUIT', [221, 250]);
    } finally {
        fclose($socket);
    }
}
