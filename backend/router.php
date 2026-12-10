<?php
// Local development only (Vercel uses vercel.json instead):
//   php -S 127.0.0.1:8000 backend/router.php   (run from the project root)
// Serves /api/*.php from backend/api and everything else from frontend/.
declare(strict_types=1);

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

// /api/auth and /api/auth.php both run backend/api/auth.php (Vercel blocks URLs ending in .php,
// so the frontend uses the short form).
if (preg_match('#^/api/([A-Za-z0-9_-]+)(?:\.php)?$#', $path, $match)) {
    $script = __DIR__ . '/api/' . $match[1] . '.php';
    if ($match[1] === 'config.local' || !is_file($script)) {
        http_response_code(404);
        return true;
    }
    $_SERVER['SCRIPT_FILENAME'] = $script;
    require $script;
    return true;
}

$frontend = realpath(__DIR__ . '/../frontend');
$file = realpath($frontend . ($path === '/' ? '/index.html' : $path));
if ($file === false || !str_starts_with($file, $frontend) || !is_file($file)) {
    http_response_code(404);
    return true;
}
$types = ['html' => 'text/html; charset=UTF-8', 'css' => 'text/css', 'js' => 'application/javascript', 'json' => 'application/json', 'svg' => 'image/svg+xml', 'png' => 'image/png', 'ico' => 'image/x-icon'];
header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
header('Cache-Control: no-cache, must-revalidate');
readfile($file);
return true;
