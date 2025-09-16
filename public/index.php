<?php
error_reporting(E_ALL);

try {
    define('BASE_DIR', dirname(__DIR__));

    /**
     *  Load global variables
     */
    include __DIR__ . "/../config/global.php";

    $env = getenv('APPLICATION_ENV');
    $env = empty($env) ? ENV_LOCAL : $env;

    /**
     * Composer Autoload
     */
    include __DIR__ . "/../vendor/autoload.php";

    /**
     * Read auto-loader
     */
    include __DIR__ . "/../config/loader.php";

    /**
     * Read services
     */
    include __DIR__ . "/../config/services.php";

    /**
     * Handle the request
     */
    $application = new \Phalcon\Mvc\Application($di);

    /**
     * Include modules
     */
    require __DIR__ . '/../config/modules.php';

    echo $application->handle()->getContent();

} catch (\Exception $e) {
    echo $e->getMessage();
}