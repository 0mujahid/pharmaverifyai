<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

sessionStart();

function avatarJson(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = db();
    ensureAvatarTable($pdo);

    $userId = (int) ($_SESSION['user_id'] ?? 0);
    $statement = $pdo->prepare('SELECT id, role FROM users WHERE id = ? AND is_active = TRUE');
    $statement->execute([$userId]);
    $user = $statement->fetch();
    if (!$user) {
        avatarJson(['error' => 'Sign in to manage your profile picture.'], 401);
    }

    // GET: the picture of yourself, or of any user when you are an admin.
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $targetId = filter_var($_GET['user_id'] ?? $userId, FILTER_VALIDATE_INT) ?: 0;
        if ($targetId !== (int) $user['id'] && $user['role'] !== 'admin') {
            avatarJson(['error' => 'You do not have access to this picture.'], 403);
        }
        $select = $pdo->prepare('SELECT mime_type, image_data FROM user_avatars WHERE user_id = ?');
        $select->execute([$targetId]);
        $avatar = $select->fetch();
        if (!$avatar) {
            avatarJson(['error' => 'No profile picture.'], 404);
        }
        header('Content-Type: ' . $avatar['mime_type']);
        header('Content-Length: ' . strlen($avatar['image_data']));
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: private, max-age=86400');
        echo $avatar['image_data'];
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        avatarJson(['error' => 'Method not allowed.'], 405);
    }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        avatarJson(['error' => 'Invalid request body.'], 400);
    }

    if (($input['action'] ?? '') === 'remove') {
        $pdo->prepare('DELETE FROM user_avatars WHERE user_id = ?')->execute([$userId]);
        avatarJson(['ok' => true, 'avatar_version' => null]);
    }

    $image = decodeImageDataUrl((string) ($input['image_data'] ?? ''), MAX_AVATAR_BYTES);
    if (is_string($image)) {
        avatarJson(['error' => $image], 422);
    }
    $save = $pdo->prepare('REPLACE INTO user_avatars (user_id, mime_type, byte_size, image_data) VALUES (?, ?, ?, ?)');
    $save->bindValue(1, $userId, PDO::PARAM_INT);
    $save->bindValue(2, $image['mime']);
    $save->bindValue(3, strlen($image['bytes']), PDO::PARAM_INT);
    $save->bindValue(4, $image['bytes'], PDO::PARAM_LOB);
    $save->execute();
    avatarJson(['ok' => true, 'avatar_version' => avatarVersion($pdo, $userId)]);
} catch (Throwable $error) {
    error_log('PharmaVerify avatar error: ' . $error->getMessage());
    avatarJson(['error' => 'Could not save or load the profile picture.'], 503);
}
