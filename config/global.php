<?php
define('ENV_LOCAL', 'local');
define('ENV_STAGING', 'staging');
define('ENV_PRODUCTION', 'production');
define('ENV_MAINTENANCE', 'maintenance');

/**
 * Used to get environment values from the sys or PHP configuration
 * @param $key
 * @return string
 */
function getVar($key){
    $env = getenv($key);
    if (empty($env)) {
        return get_cfg_var($key);
    }
    return $env;
}