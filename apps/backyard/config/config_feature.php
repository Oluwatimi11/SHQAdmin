<?php
/**
 * Created by PhpStorm.
 * User: damilare-konga
 * Date: 4/3/17
 * Time: 1:23 PM
 */

$oauth_client_id = getVar('oauth_client_id');
$oauth_client_secret = getVar('oauth_client_secret');
$_auth_url = 'https://staging-auth.igbimo.com/';

/* Further overrides for our local configuration. */
$config_feature = [
    /*'baseUrl' => "https://staging-groceries-shqadmin.igbimo.com",
    'googleAuth' => [
        'gclientId' => '908727127114-5e5ob6rb3iahbo6s48d0o2ohbmq3e1o5.apps.googleusercontent.com',
        'gclientSecret' => 'iom0M-ob1oT22d-i9yrc2O0C',
        'gdeveloperKey' => 'AIzaSyApJkagkl0MsBZFFPQjGLqPuJSyamIrPAY',
        'google_app_url' => 'http://staging-groceries-shqadmin.igbimo.com/'
    ],
    'app_url' => 'https://staging-groceries-shqadmin.igbimo.com/',*/
    'baseUrl' => "https://staging2-sellerhq.igbimo.com",
    'googleAuth' => [
        'gclientId' => '908727127114-5e5ob6rb3iahbo6s48d0o2ohbmq3e1o5.apps.googleusercontent.com',
        'gclientSecret' => 'iom0M-ob1oT22d-i9yrc2O0C',
        'gdeveloperKey' => 'AIzaSyApJkagkl0MsBZFFPQjGLqPuJSyamIrPAY',
        'google_app_url' => 'http://staging-shqadmin.igbimo.com',
    ],
    'app_url' => 'https://staging-shqadmin.igbimo.com/',
    'api' => [
        'shqmw' => [
            'baseUrl' => 'http://staging-groceries-sellerhqmw.igbimo.com',
            'timeout' => 30,
        ],
        'stock_req' => [
            'baseUrl' => 'http://staging-groceries-stock-request-service.igbimo.com/v1/',
            'timeout' => 30,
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
$config = array_replace_recursive($config_base, $config_feature);
return new \Phalcon\Config($config);
