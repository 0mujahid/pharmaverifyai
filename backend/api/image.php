<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

sessionStart();

function imageError(string $message, int $status): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['error' => $message]);
    exit;
}

try {
    $pdo = db();
    ensureScanImageTable($pdo);

    $userId = (int) ($_SESSION['user_id'] ?? 0);
    $userStatement = $pdo->prepare('SELECT id, role FROM users WHERE id = ? AND is_active = TRUE');
    $userStatement->execute([$userId]);
    $user = $userStatement->fetch();
    if (!$user) {
        imageError('Sign in to view scan images.', 401);
    }

    $scanId = filter_var($_GET['scan_id'] ?? null, FILTER_VALIDATE_INT);
    if (!$scanId) {
        imageError('Choose a valid scan.', 422);
    }

    $statement = $pdo->prepare(
        'SELECT v.user_id, v.image_name, i.mime_type, i.byte_size, i.image_data
         FROM scan_images i JOIN verification_logs v ON v.id = i.verification_log_id
         WHERE i.verification_log_id = ?'
    );
    $statement->execute([$scanId]);
    $image = $statement->fetch();
    if (!$image) {
        imageError('No image is stored for this scan.', 404);
    }
    // Admins see every image; other users only see images from their own scans.
    if ($user['role'] !== 'admin' && (int) $image['user_id'] !== (int) $user['id']) {
        imageError('You do not have access to this image.', 403);
    }

    $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$image['mime_type']] ?? 'img';
    $baseName = pathinfo((string) $image['image_name'], PATHINFO_FILENAME);
    $baseName = preg_replace('/[^A-Za-z0-9._-]+/', '_', $baseName) ?: 'scan';
    $fileName = sprintf('scan-%d-%s.%s', $scanId, $baseName, $extension);
    $disposition = isset($_GET['download']) ? 'attachment' : 'inline';

    header('Content-Type: ' . $image['mime_type']);
    header('Content-Length: ' . strlen($image['image_data']));
    header('Content-Disposition: ' . $disposition . '; filename="' . $fileName . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=300');
    echo $image['image_data'];
} catch (Throwable $error) {
    error_log('PharmaVerify image error: ' . $error->getMessage());
    imageError('Could not load the image.', 503);
}
