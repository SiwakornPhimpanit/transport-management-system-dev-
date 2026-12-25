<?php
$app = require __DIR__ . '/../config/app.php';
$views = __DIR__ . '/../app/views/';
require $views . 'layouts/header.php';
require $views . 'dashboard/admin.php';
require $views . 'layouts/footer.php';
