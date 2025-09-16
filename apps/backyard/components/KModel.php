<?php
namespace Backyard\Components;

/**
 * Created by PhpStorm.
 * User: abdul-rahman.shitu
 * Date: 5/19/2016
 * Time: 5:31 PM
 */

use GuzzleHttp\Client as Client;
use GuzzleHttp\Exception\RequestException;
use Phalcon\DI\FactoryDefault;

class KModel
{
    /**
     * This is used to communicate with the oauth server
     * @var \GuzzleHttp\Client
     */
    protected $httpClient;

    /**
     * Phalcon Dependency Injection manager
     * @var \Phalcon\DiInterface
     */
    protected $di;

    protected $apiKey = null;

    /**
     * @var OauthManager
     */
    protected $oauthManager;
    protected $baseUrl = null;
    protected $timeout = 30;
    protected $verifySSLCertificate = false;
    protected $scope = null;

    public function __construct($apiKey, $config=[])
    {
        $this->apiKey = $apiKey;
        $this->di = FactoryDefault::getDefault();

        $this->loadConfig($config);
        $this->oauthManager = new OauthManager($apiKey, [
            'scope' => $this->scope
        ]);

        $this->httpClient = new Client([
            'base_uri' => $this->baseUrl
        ]);
    }

    /**
     * Loads the Oauth config into the instance's fields
     * @param array $extraConfig - used to overriding default oauth config
     */
    public function loadConfig($extraConfig = [])
    {
        $config = (empty($this->di['config']['api'][$this->apiKey])) ? [] : get_object_vars($this->di['config']['api'][$this->apiKey]);
        if (is_array($config) && is_array($extraConfig)){
            $config = array_merge($config, $extraConfig);
            foreach ($config as $key => $value) {
                if (!method_exists($this, $key) && !property_exists($this, $key)) {
                    continue;
                }
                if (!is_callable($value)) {
                    $this->{$key} = $value;
                } else {
                    $this->{$key} = $value();
                }
            }
        }
    }

    /**
     * Makes request to external endpoints
     * @param string $path - the path to the endpoint
     * @param array $params - the params for the endpoint
     * @param string $httpMethod - the HTTP method to use
     * @return array
     */
    public function request($path, $params = [], $httpMethod='GET')
    {
        try {
            $access_token = $this->oauthManager->getAccessToken();
            if (empty($access_token)){
                return [SHQResponse::P_STATUS => SHQResponse::STATUS_ERROR, SHQResponse::P_CODE => ResponseCode::UNABLE_TO_GET_ACCESS_TOKEN];
            }

            $params['query']['access_token'] = $access_token;
            $httpMethod = strtoupper(trim($httpMethod));
            $response = $this->httpClient->request($httpMethod, $path, $params);

            //there is an access denied response, delete tokens
            if ($response->getStatusCode() == 403){
                $this->oauthManager->clearAuthData();
                return [SHQResponse::P_STATUS => SHQResponse::STATUS_ERROR, SHQResponse::P_CODE => ResponseCode::ACCESS_DENIED];
            }
            $contents = $response->getBody()->getContents();

            return json_decode($contents, true);
        } catch (\Exception $e) {
            $message = ($e instanceof RequestException) ? $e->getResponse()->getBody()->getContents() : $e->getMessage();
            $message = json_decode($message, true);
            return [SHQResponse::P_STATUS => SHQResponse::STATUS_ERROR, SHQResponse::P_MESSAGE => $message, SHQResponse::P_CODE => ResponseCode::ERROR_ON_API_REQUEST];
        }
    }
}