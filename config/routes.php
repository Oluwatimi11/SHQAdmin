<?php
use \Phalcon\DI\FactoryDefault;
use Phalcon\Mvc\Router;
use Phalcon\Mvc\Router\Group as RouterGroup;

$di = FactoryDefault::getDefault();

$route = new Router(false);
$route->setDI($di);

$route->setDefaultModule('backyard');
$route->setDefaultNamespace('Backyard\Controllers');

//Backyard on Admin
$backyard = new RouterGroup(
    [
        'module' => 'backyard'
    ]
);

$backyard->add('/gateway/{group}/{endpoint}', 'Backyard\Controllers\Index::gateway')->via(['GET']);

$backyard->setPrefix('/backyard');
//external api calls
$backyard->add('/api/{api}/{path:[a-zA-Z0-9/\-\+]*}', 'Backyard\Controllers\Index::route')->via(['POST', 'GET', 'PUT', 'DELETE']);

$route->add('/demo', 'Backyard\Controllers\Index::demo');
$route->add('/', 'Backyard\Controllers\Index::index');
$route->add('/view/{id}', 'Backyard\Controllers\Index::index');
$route->add('/login', 'Backyard\Controllers\Index::login');
$route->add('/logout', 'Backyard\Controllers\Index::logout');
$route->add('/status', 'Backyard\Controllers\Index::status');

$route->mount($backyard);
$route->handle();
return $route;