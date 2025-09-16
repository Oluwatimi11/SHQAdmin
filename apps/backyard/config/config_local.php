<?php
$oauth_client_id = getVar('oauth_client_id');
$oauth_client_secret = getVar('oauth_client_secret');

$_auth_url = 'https://staging-auth.igbimo.com/';

/*
    For our sellerHQ Middleware URL: We point it to the legacy "local.sellerhq" URL... but essentially we are expecting
    a docker container to run for SHQ MW. Make a connection if the link is available.
*/
$shqmw_url=getVar('SHQMW_BASE_URL');

/*
    For our Redis connection: Use the redis link from our dockerized environment, or the REDIS environment variable as
    passed into the admin application. The docker env variable takes precedence.
*/
$redis_connection = getVar('REDIS_SERVER');

/* Further overrides for our local configuration. */
$config_local = [
    'baseUrl' => "http://local.sellerhq.konga.com",
    'googleAuth' => [
        'gclientId' => '908727127114-5e5ob6rb3iahbo6s48d0o2ohbmq3e1o5.apps.googleusercontent.com',
        'gclientSecret' => 'iom0M-ob1oT22d-i9yrc2O0C',
        'gdeveloperKey' => 'AIzaSyApJkagkl0MsBZFFPQjGLqPuJSyamIrPAY',
        'google_app_url' => 'http://local.shqadmin.konga.com/'
    ],
    'app_url' => 'http://local.shqadmin.konga.com/',
    'oauth' => [
        'verifySSLCertificate' => false
    ],
    'api' => [
        'shqmw' => [
            'baseUrl' => $shqmw_url,
            'timeout' => 30,
        ],
        'stock_req' => [
            'baseUrl' => 'http://staging-stock-request-service.igbimo.com/v1/',
            'timeout' => 30,
        ],
        'gateway' => [
            'baseUrl' => 'http://staging-shq-admin-api.igbimo.com/v1/graphql'
        ]
    ],
    'security' => [
        'cookies' => [
            'domain'=>'.konga.com',
            'secure' => false
        ]
    ]
];
$config_base = include __DIR__ . "/config.php";
$config = array_replace_recursive($config_base, $config_local);
return new \Phalcon\Config($config);