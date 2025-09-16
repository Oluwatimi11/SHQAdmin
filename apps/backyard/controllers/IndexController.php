<?php
namespace Backyard\Controllers;

use Backyard\Components\KModel;
use Backyard\Models\Officer;

class IndexController extends ControllerBase
{

    public function indexAction()
    {
        //todo: use for main page
        if(!$this->view->auth_status) {
            $code = '';
            if($this->request->get('code')) {
                $code = $this->request->get('code');
            }
            $this->response->redirect('/login?code='.$code);
        }

        $page_id = $this->dispatcher->getParam('id');
        $this->view->name = "";
        if(empty($page_id)) {
            $this->view->page = $this->component->menu->getHomePage();
        }else {
            $widgets = $this->component->menu->getWidgets($page_id);

            //ToDo To be continued.
        }
    }

    public function statusAction(){
        return $this->response->sendSuccess();
    }
    
    public function loginAction() 
    {
        if($this->request->get('code')) {
            $code = $this->request->get('code');
            $officer = new Officer();
            $response = $officer->authenticate($code);

            if(!empty($response) && !isset($response['code']) && !isset($response['message'])) {
                    $identifier = $response['profile']['id'];
                    $menu_data = $this->component->menu->parseMenuData($response['menu_data'], $identifier);
                    $this->component->cache->setIdentifier($identifier);
                    $this->component->cache->setContext($this)->cache('menu_widgets_'.$identifier, serialize($response['menu_widgets']));
                    $this->component->cache->setContext($this)->cache('menus_'.$identifier, serialize($menu_data));
                    $this->component->cache->setContext($this)->cache('officer_'.$identifier, serialize($response));
                    $this->component->cache->setContext($this)->cache('access_token_'.$identifier, $response['auth_token']);
                    $response['auth_token'] = "";

                    $this->response->redirect('/trading');

            }else {
                $this->view->error_message = "You are not authorized to access this system ## Empty Response";
            }
        }
    }

    public function logoutAction()
    {
        $identifier = $this->component->cache->getIdentifier();
//        $tokenCacheKey = 'access_token_' . $identifier;
//        $token = $this->component->cache->setContext($this)->fetchFromCache($tokenCacheKey);
//        $query = $this->di->getGraphqlClient()->getQuery("merchant", "logout", ['token' => $token]);
//        $this->di->getGraphqlClient()->unsetUserToken();
//        $this->di->getGraphqlClient()->sendRequest($query);
        $this->component->cache->setContext($this)->flushCache(['officer', 'menu_widgets', 'menus', 'admin-menu-'.$identifier,'access_token']);
        $this->response->redirect('/');
    }
    
    public function demoAction()
    {
        $this->view->title = "SHQ Admin Dashboard - Widget Title";
    }

    public function routeAction()
    {
        $model = new KModel($this->dispatcher->getParam('api'));

        $path = $this->dispatcher->getParam('path');
        $httpMethod = $this->request->getMethod();
        $params = [
            'query' => $this->request->getQuery(),
            'json' => $this->request->getJsonRawBody(true)
        ];
        $identifier = $this->component->cache->getIdentifier();
        $token = $this->component->cache->setContext($this)->fetchFromCache('access_token_'.$identifier);
        $token = empty($token) ? '' : $token;
        $params['query']['auth_token']= $token;
        return $this->response->sendRaw(($model->request($path, $params, $httpMethod)));
    }

    public function gatewayAction()
    {
        $group = $this->dispatcher->getParam('group');
        $endpoint = $this->dispatcher->getParam('endpoint');
        $payloadKey = $this->di->getGraphqlClient()->getPayloadKey($endpoint);
        $params = $this->request->getQuery();
        $query = $this->di->getGraphqlClient()->getQuery($group, $endpoint, $params);
        if ($this->di->getGraphqlClient()->getErrors()) {
            return $this->response->sendRaw($this->di->getGraphqlClient()->getErrors());
        }
        $result = $this->di->getGraphqlClient()->sendRequest($query);
        if ($this->di->getGraphqlClient()->getErrors()) {
            return $this->response->sendRaw($this->di->getGraphqlClient()->getErrors());
        }
        return $this->response->sendRaw($result[$payloadKey]);
    }
}

