<?php
$oauth_client_id = getVar('oauth_client_id');
$oauth_client_secret = getVar('oauth_client_secret');
$_auth_url = getVar('AUTH_URL');
$shqmwBaseurl = getVar('SHQMW_BASE_URL');
$baseurl = getVar('BASE_URL');
$domain = getVar('DOMAIN');

$config_production = [
    'baseUrl' => $baseurl,
    'googleAuth' => [
        'gclientId' => getVar('GOOGLE_CLIENT_ID'),
        'gclientSecret' => getVar('GOOGLE_CLIENT_SECRET'),
        'gdeveloperKey' => 'AIzaSyApJkagkl0MsBZFFPQjGLqPuJSyamIrPAY',
        'google_app_url' => getVar('GOOGLE_REDIRECT_URL'),
    ],
    'app_url' => '',
    'api' => [
        'kpay' => [
            'baseUrl' => 'https://api.kongapay.com/v1/',
        ],
        'kpay_v2' => [
            'baseUrl' => 'https://api.kongapay.com/v2/',
        ],
        'shqmw' => [
            'baseUrl' => $shqmwBaseurl,
            'publicUrl' => 'https://shqmw.igbimo.com/',
        ],
        'seller-ratings' => [
            'baseUrl' => 'https://sellerratings.igbimo.com/v2/',
            'verifySSLCertificate' => false,
        ],
        'ratings' => [
            'baseUrl' => 'https://sellerratings.igbimo.com/v2/',
            'verifySSLCertificate' => false,
        ],
        'ktalk' => [
            'baseUrl' => 'https://ktalk.igbimo.com/v1/',
            'verifySSLCertificate' => true,
        ],
        'k-express-mw' => [
            'baseUrl' => 'http://api.mercury.ng/',
        ],
        'stock_req' => [ 
            'baseUrl' => 'http://stockrequestservice.default.svc.cluster.local./v1/',
            'timeout' => 60,
        ],
        'gateway' => [
            'baseUrl' => 'http://shq-admin-api.igbimo.com/v1/graphql'
        ]
    ],
    'security' => [
        'cookies' => [
            'domain'=>$domain,
            'secure' => true
        ]
    ]
];
$config_base = include __DIR__ . DIRECTORY_SEPARATOR . "config.php";
$config = array_replace_recursive($config_base, $config_production);
return new \Phalcon\Config($config);
