<?php
namespace Backyard\Controllers;

use Backyard\Components\GraphQL;
use Phalcon\Mvc\Controller;
use Phalcon\Http\Request as Request;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\DI\FactoryDefault;

/**
 * Class ControllerBase
 *
 * @property \Backyard\Components\SHQResponse response
 * @property \Phalcon\Security security
 * @property \Predis\Client cache
 * @property MvcDispatcher dispatcher
 * @property Request request
 */

class ControllerBase extends Controller
{
    public function initialize() {
        $url = $this->request->getURI();
        $identifier = $this->component->cache->getIdentifier();
        if(!$identifier || !in_array( $url, (array)$this->config->noauth)) {
            if(empty($this->component->cache->setContext($this)->exists('officer_'.$identifier))) {

                $this->view->auth_url = $this->googleClient->createAuthUrl();
                $this->view->auth_status = false;
            }else{
                $menu = unserialize($this->component->cache->setContext($this)->fetchFromCache('menus_'.$identifier));
                $this->di = FactoryDefault::getDefault();
                $application_config = [];
                $application_config['env'] = $this->di['env'];
                $application_config['shqmw'] = $this->di['config']['api']['shqmw'];
                //$application_config['stock'] = $this->di['config']['api']['stock_req'];
                $application_config['baseUrl'] = $this->di['config']['baseUrl'];
                $this->view->config = json_encode($application_config);
                $this->component->menu->setMenu($menu);
                $this->view->officer = unserialize($this->component->cache->setContext($this)->fetchFromCache('officer_'.$identifier));
                $this->view->officerJSON = json_encode(unserialize( $this->component->cache->setContext($this)->fetchFromCache('officer_'.$identifier)));
                $this->view->identifier = $identifier;
                $this->view->auth_status = true;
            }
        }else{
            $this->view->auth_status = false;
        }
    }
}
