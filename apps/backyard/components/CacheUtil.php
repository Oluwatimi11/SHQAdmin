<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 5/27/16
 * Time: 12:44 PM
 */
namespace Backyard\Components;

use \Phalcon\Mvc\User\Component as Component;
use \Phalcon\DI\FactoryDefault;

class CacheUtil extends Component {
    protected $context;
    protected $di;
    public function __construct()
    {
        $this->di = FactoryDefault::getDefault();
    }

    public function setContext($container) {
        $this->context = $container;
        return $this;
    }

    public function cache($key, $data) {
        if($this->context) {
            $this->context->cache->set('shq_admin_'.$key, $data);
            return $this;
        }
        return false;
    }

    public function setIdentifier($identifier) {
        $this->sessionManager->authUser->indentity = base64_encode($identifier);
    }

    public function getIdentifier() {
        if(!isset($this->sessionManager->authUser->indentity)) {return false;}
        return base64_decode($this->sessionManager->authUser->indentity);
    }

    public function fetchFromCache($key) {
        return $this->context->cache->get('shq_admin_'.$key);
    }

    public function deleteCache($key) {
        if($this->context->cache->exists('shq_admin_'.$key)) {
            $this->context->cache->del('shq_admin_'.$key);
        }
    }

    public function exists($key) {
        return $this->context->cache->exists('shq_admin_'.$key);
    }

    /***
     * @param array $keys RedisKeys to be deleted
     */

    public function flushCache(array $keys) {
        $identifier = $this->getIdentifier();
        foreach ($keys as $k => $v) {
            if($this->context->cache->exists('shq_admin_'.$keys[$k].'_'.$identifier)) {
                $this->context->cache->del('shq_admin_'.$keys[$k].'_'.$identifier);
            }
        }
        $this->context->viewCache->flush();
        session_destroy();
        if (isset($this->sessionManager->authUser->indentity)) {
            unset($this->sessionManager->authUser->indentity);
        }
    }
}