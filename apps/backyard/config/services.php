<?php

use Phalcon\DI\FactoryDefault;
use Phalcon\Mvc\View;
use Phalcon\Mvc\Url as UrlResolver;
use Phalcon\Db\Adapter\Pdo\Mysql as DbAdapter;
use Phalcon\Mvc\View\Engine\Volt as VoltEngine;
use Phalcon\Mvc\Model\Metadata\Memory as MetaDataAdapter;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Mvc\Router;
use Backyard\Components\SHQResponse;
use Backyard\Components\Menu;
use Phalcon\Session\Adapter\Files as Session;
use Phalcon\Session\Bag as SessionBag;
use Predis\Session\Handler as Handler;


/**
 * Registered the config to make it accessible global
 */
$di['config'] = $config;

/**
 * Added cache functionality for data
 */
$di->set('cache', function () use ($config){
    Predis\Autoloader::register();
    return new Predis\Client([ 'scheme' => 'tcp', 'host' => $config->redis, 'port' => $config->redisPort, 'prefix' => 'sessions:']);
  }, true);


$di->setShared('graphqlClient', function () use ($config) {
    return new \Backyard\Components\GraphQL($config->api->gateway->baseUrl);
});

/**
 * Setting up the view component
 */
$di->set('view', function () use ($config) {

    $view = new View();

    $view->setViewsDir($config->application->viewsDir);

    $view->registerEngines(array(
        '.volt' => function ($view, $di) use ($config) {

            $volt = new VoltEngine($view, $di);

            $volt->setOptions(array(
                'compiledPath' => $config->application->cacheDir,
                'compiledSeparator' => '_'
            ));

            return $volt;
        },
        '.phtml' => 'Phalcon\Mvc\View\Engine\Php'
    ));

    return $view;
}, true);

/**
 * If the configuration specify the use of metadata adapter use it or use memory otherwise
 */
$di->set('modelsMetadata', function () {
    return new MetaDataAdapter();
});


/**
 * Adding custom Response class [PackedResponse]
 */
$di->set('response', function() {
    $response = new SHQResponse();
    return $response;
});


$di->setShared('sessionManager', function () use ($di, $config) {
    $obj = new stdClass();
    $redis_handle =  new Predis\Client([ 'scheme' => 'tcp', 'host' => $config->redis, 'port' =>  $config->redisPort, 'prefix' => 'sessions:']);
    $obj->sessionHandler = new Handler($redis_handle, array('gc_maxlifetime' => 354000));
    $obj->sessionHandler->register();
    $obj->session = $obj->sessionHandler->getClient();
    session_start();
    $obj->authUser  = new SessionBag('user');
    $obj->authUser->setDI($di);

    return $obj;
});


/**
 * Adding custom cache layer for files
 */
$di->setShared('viewCache', function() use ($config) {
    return new Phalcon\Cache\Backend\File (
        new Phalcon\Cache\Frontend\Output(['lifetime' => 172800]), /* 2 days */
        ['cacheDir' => $config->application->cacheDir]
    );
});

/**
 * Adding Menu component
 */
$di->setShared('component', function() {
    $obj = new stdClass();
    $obj->menu = new Menu();
    $obj->widgetLoader = new \Backyard\Components\WidgetLoader();
    $obj->Frame = new \Backyard\Components\Frame();
    $obj->cache = new \Backyard\Components\CacheUtil();
    return $obj;
});

$di->setShared('googleClient', function() use ($config) {
    $googleClient = new Google_Client();
    $googleClient->setAccessType('online');
    $googleClient->setClientId($config->googleAuth->gclientId);
    $googleClient->setClientSecret($config->googleAuth->gclientSecret);
    $googleClient->setRedirectUri($config->googleAuth->google_app_url);
    $googleClient->setDeveloperKey($config->googleAuth->gdeveloperKey);
    $googleClient->setScopes(array('https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/userinfo.profile'));

    return $googleClient;
});
