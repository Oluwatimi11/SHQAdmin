<?php
namespace Backyard;

use \Phalcon\Loader;
use \Phalcon\Mvc\ModuleDefinitionInterface;
use \Phalcon\DI\FactoryDefault;

/**
 * Created by PhpStorm.
 * User: abdul-rahman.shitu
 * Date: 5/23/2016
 * Time: 11:47 AM
 */
class Module implements ModuleDefinitionInterface
{
    public function registerAutoloaders(\Phalcon\DiInterface $di = null)
    {
        if (empty($di)) {
            $di = FactoryDefault::getDefault();
        }
        $loader = new Loader();

        $loader->registerNamespaces(array(
            'Backyard\Controllers' => __DIR__ . '/controllers/',
            'Backyard\Models' => __DIR__ . '/models/',
            'Backyard\Components' => __DIR__ . '/components/',
        ));

        $loader->register();
    }

    /**
     * Registers the module-only services
     *
     * @param \Phalcon\DiInterface $di
     */
    public function registerServices(\Phalcon\DiInterface $di)
    {
        require __DIR__ . "/config/global.php";
        /**
         * Read the configuration
         */
        $config = include __DIR__ . "/config/config_{$di['env']}.php";

        /**
         * Read services
         */
        include __DIR__ . "/config/services.php";
    }
}