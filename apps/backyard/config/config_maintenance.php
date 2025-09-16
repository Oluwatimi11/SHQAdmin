<?php
$oauth_client_id = getVar('oauth_client_id');
$oauth_client_secret = getVar('oauth_client_secret');
$_auth_url = 'https://auth.igbimo.com/';

$config_maintenance = [

];
$config_base = include __DIR__ . DIRECTORY_SEPARATOR . "config.php";
$config = array_replace_recursive($config_base, $config_maintenance);
return new \Phalcon\Config($config);
