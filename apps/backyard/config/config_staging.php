<?php
$oauth_client_id = getVar('oauth_client_id');
$oauth_client_secret = getVar('oauth_client_secret');
$_auth_url = 'https://staging-auth.igbimo.com/';

$config_staging2 = [
    'baseUrl' => "https://staging2-sellerhq.igbimo.com",
    'googleAuth' => [
        'gclientId' => getVar('GOOGLE_CLIENT_ID'),
        'gclientSecret' => getVar('GOOGLE_CLIENT_SECRET'),
        'gdeveloperKey' => 'AIzaSyApJkagkl0MsBZFFPQjGLqPuJSyamIrPAY',
        'google_app_url' => getVar('GOOGLE_REDIRECT_URL'),
    ],
    'app_url' => 'https://staging-shqadmin.igbimo.com/',
    'api' => [
        'stock_req' => [
            'baseUrl' => 'http://stockrequestservice.default.svc.cluster.local/v1/',
            'timeout' => 60,
        ],
        'gateway' => [
            'baseUrl' => 'http://staging-shq-admin-api.igbimo.com/v1/graphql'
        ]
    ],
    'security' => [
        'cookies' => [
            'domain'=>'staging-shqadmin.igbimo.com',
            'secure' => false
        ]
    ]
];

$config_base = include __DIR__ . DIRECTORY_SEPARATOR . "config.php";
$config = array_replace_recursive($config_base, $config_staging2);
return new \Phalcon\Config($config);
