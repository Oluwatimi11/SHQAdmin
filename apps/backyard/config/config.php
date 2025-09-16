<?php
//KongaPay V3
$kpay_oauth_client_id = 'sellerhq100223344'; //getVar('kpay_oauth_client_id');
$kpay_oauth_client_secret = 'SelleRHQ_K0ng$'; //getVar('kpay_oauth_client_secret');
$kpay_auth_url = 'https://staging-kongapayauth.igbimo.com';

$redis_port = getVar('REDIS_PORT');

return [
    'application' => array(
        'componentsDir' => __DIR__ . '/../components/',
        'controllersDir' => __DIR__ . '/../controllers/',
        'modelsDir'      => __DIR__ . '/../models/',
        'viewsDir'       => __DIR__ . '/../views/',
        'pluginsDir'     => __DIR__ . '/../plugins/',
        'libraryDir'     => __DIR__ . '/../library/',
        'cacheDir'       => __DIR__ . '/../cache/',
        'baseUri'        => '/../shqadmin/',
    ),
    'redis' => getVar('REDIS_SERVER'),
    'redisPort' => (empty($redis_port)) ? 6379 : $redis_port,
    'oauth' => [
        'authUrl' => $_auth_url,
        'clientId' => $oauth_client_id,
        'clientSecret' => $oauth_client_secret,
        'requestTokenURL' => 'authorize',
        'accessTokenURL' => 'token',
        'refreshTokenURL' => 'token',
        'requestTokenArrayPath' => 'data.code',
    ],
    'noauth' => [
        '/login'
    ],
    'api' => [
        'kpay' => [
            'baseUrl' => 'https://staging-kpay.igbimo.com/v1/',
            'verifySSLCertificate' => false,
            'timeout' => 30,
        ],
        'kpay_v2' => [
            'baseUrl' => 'https://staging-kpay.igbimo.com/v2/',
            'verifySSLCertificate' => false,
            'timeout' => 30,
        ],
        'kpay_v3' => [
            'baseUrl' => 'http://kpay-wall.bamboo-kongapay-mw.igbimo.com/v3/',
            'timeout' => 30,
        ],
        'shqmw' => [
            'baseUrl' => getVar('SHQMW_BASE_URL'),
            'timeout' => 30,
        ],
        'ratings' => [
            'baseUrl' => 'https://staging-sellerratings.igbimo.com/v2/',
            'timeout' => 30,
        ],
        'seller-ratings' => [
            'baseUrl' => 'https://staging-sellerratings.igbimo.com/v2/',
            'timeout' => 30,
        ],
        'ktalk' => [
            'baseUrl' => 'https://staging-ktalk.igbimo.com/v1/',
            'verifySSLCertificate' => false,
            'timeout' => 30,
        ],
        'k-express-mw' => [
            'baseUrl' => 'http://api.staging2.mercury.ng/',
            'verifySSLCertificate' => false,
            'timeout' => 60,
        ],
        'gateway' => [
            'baseUrl' => getVar('GRAPHQL_URL')
        ]
    ]
];
