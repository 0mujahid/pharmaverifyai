<?php
declare(strict_types=1);

// Public runtime settings for the frontend, loaded by index.html as a script.
// Set MODEL_API_URL in Vercel to the URL of the deployed model service (see models/README).
require __DIR__ . '/db.php';

header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');

$modelApi = rtrim((string) appConfig('model_api_url', ''), '/');
if ($modelApi !== '') {
    echo 'window.PHARMAVERIFY_MODEL_API = ' . json_encode($modelApi, JSON_UNESCAPED_SLASHES) . ";\n";
}
