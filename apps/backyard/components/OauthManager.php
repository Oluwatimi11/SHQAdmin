<?php
namespace Backyard\Components;

/**
 * Created by PhpStorm.
 * User: abdul-rahman.shitu
 * Date: 5/20/2016
 * Time: 10:40 AM
 */

use GuzzleHttp\Client as Client;
use Phalcon\DI\FactoryDefault;

/**
 * Class OauthManager
 *
 * This class is used to manage OAuth access to services
 */
class OauthManager
{
    const CACHE_PREFIX = 'oauth.';
    const CACHE_ACCESS_TOKEN_SUFFIX = '.access_token';
    const CACHE_REFRESH_TOKEN_SUFFIX = '.refresh_token';

    /**
     * The default time for the refresh token to expire
     * @var int
     */
    const REFRESH_TOKEN_TIMEOUT = 1036800; // 12 days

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

    /**
     * Used to cache the tokens
     * @var  \Predis\Client
     */
    protected $cache;

    /**
     * This is the key indicating the service the access_token is being created for
     * @var string
     */
    protected $apiKey;

    /**
     * @var array|null
     */
    protected $authData = null;

    /**
     * The OAuth Server base URL
     * @var string
     */
    protected $authUrl = null;

    /**
     * The OAuth Client Id
     * @var string
     */
    protected $clientId = null;

    /**
     * The OAuth Client Secret
     * @var string
     */
    protected $clientSecret = null;

    /**
     * The URL path for getting the request token (i.e. authentication code) using to get the access token
     * @var string
     */
    protected $requestTokenURL = null;

    /**
     * The URL path for getting the access token using the authentication code
     * @var string
     */
    protected $accessTokenURL = null;

    /**
     * The URL path for getting the access token using the refresh token
     * @var string
     */
    protected $refreshTokenURL = null;

    /**
     * A string used to indicate the array path to the request token after successfully fetching the request token payload
     * @var string
     */
    protected $requestTokenArrayPath = null;

    /**
     * The scope needed for the access token
     * @var string
     */
    protected $scope = null;

    /**
     * Indicates whether to verify SSL certificate
     * @var bool
     */
    protected $verifySSLCertificate = false;

    /**
     * The access token
     * @var string
     */
    protected $accessToken = null;

    /**
     * The refresh token
     * @var string
     */
    protected $refreshToken = null;

    /**
     * OauthManager constructor.
     * @param string $apiKey - the key indicating the service the access_token is being created for
     * @param array $config - Used to set any extra configurations
     */
    public function __construct($apiKey, $config=[])
    {
        $this->apiKey = $apiKey;
        $this->di = FactoryDefault::getDefault();
        $this->cache = $this->di['cache'];

        $this->loadConfig($config);
        $this->loadAuthData();

        $this->httpClient = new Client([
            'base_uri' => $this->authUrl
        ]);
    }

    /**
     * Fetches the request token (i.e. authentication code)
     * @return string|null
     */
    protected function getRequestToken()
    {
        try {
            $payload = [
                'response_type' => 'code',
                'client_id' => $this->clientId,
                'state' => microtime(true),
            ];

            if (!empty($this->scope)) {
                $payload['scope'] = implode(' ', $this->scope);
            }
            $response = $this->httpClient->request('GET', $this->requestTokenURL, [
                'verify' => $this->verifySSLCertificate,
                'query' => $payload
            ]);
            $content = $response->getBody()->getContents();

            $token = Util::getInnerValue(json_decode($content, true), explode('.', $this->requestTokenArrayPath));

            return (is_string($token)) ? $token : null;
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Fetches the access_token and refresh_token from cache
     */
    protected function loadAuthData()
    {
        $rawAccessToken = $this->cache->get(self::CACHE_PREFIX . $this->apiKey . self::CACHE_ACCESS_TOKEN_SUFFIX);
        $rawRefreshToken = $this->cache->get(self::CACHE_PREFIX . $this->apiKey . self::CACHE_REFRESH_TOKEN_SUFFIX);
        if (!empty($rawAccessToken)) {
            $this->accessToken = $rawAccessToken;
        }
        if (!empty($rawRefreshToken)) {
            $this->refreshToken = $rawRefreshToken;
        }
    }

    /**
     * Clear the auth date (i.e. access_token and refresh_token)
     */
    public function clearAuthData()
    {
        $this->accessToken = null;
        $this->refreshToken = null;
        $this->cache->del(self::CACHE_PREFIX . $this->apiKey . self::CACHE_ACCESS_TOKEN_SUFFIX);
        $this->cache->del(self::CACHE_PREFIX . $this->apiKey . self::CACHE_REFRESH_TOKEN_SUFFIX);
    }

    /**
     * Saves the access token in cache
     * @param int $timeout - the time it takes for the token to expire in seconds
     */
    protected function cacheAccessToken($timeout)
    {
        if (empty($this->accessToken)){
            return;
        }
        $key = self::CACHE_PREFIX . $this->apiKey . self::CACHE_ACCESS_TOKEN_SUFFIX;
        $this->cache->set($key, $this->accessToken);
        $this->cache->expire($key, $timeout);
    }

    /**
     * Saves the refresh token in cache
     * @param int $timeout - the time it takes for the token to expire in seconds
     */
    protected function cacheRefreshToken($timeout)
    {
        if (empty($this->refreshToken)){
            return;
        }
        $key = self::CACHE_PREFIX . $this->apiKey . self::CACHE_REFRESH_TOKEN_SUFFIX;
        $this->cache->set($key, $this->refreshToken);
        $this->cache->expire($key, $timeout);
    }

    /**
     * Loads the Oauth config into the instance's fields
     * @param array $extraConfig - used to overriding default oauth config
     */
    protected function loadConfig($extraConfig = [])
    {
        $config = (empty($this->di['config']['oauth'])) ? [] : get_object_vars($this->di['config']['oauth']);
        //var_dump($config); die;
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

    public function getAccessToken()
    {
        try {
            //if the access_token was fetched from cache, return it
            if (!empty($this->accessToken)) {
                return $this->accessToken;
            }

            //initialising params
            $url = null;
            $authData = [
                'client_id' => $this->clientId,
                'client_secret' => $this->clientSecret
            ];

            if (empty($this->refreshToken)) {
                //if the refresh token could not be fetched from the cache, use authentication code
                $url = $this->accessTokenURL;
                $authData['grant_type'] = 'authorization_code';
                $authData['code'] = $this->getRequestToken();
            } else {
                //else use the refresh token
                $url = $this->refreshTokenURL;
                $authData['grant_type'] = 'refresh_token';
                $authData['refresh_token'] = $this->refreshToken;
            }

            //making request for access token
            $response = $this->httpClient->request('POST', $url, [
                'verify' => $this->verifySSLCertificate,
                'json' => $authData,
            ])->getBody()->getContents();

            //fetching tokens
            $response_arr = json_decode($response, true);
            $this->accessToken = Util::getInnerValue($response_arr, ['data', 'authorize', 'access_token']);
            $this->refreshToken = Util::getInnerValue($response_arr, ['data', 'authorize', 'refresh_token']);
            $expiresIn = Util::getInnerValue($response_arr, ['data', 'authorize', 'expires_in']);

            //cache tokens
            $this->cacheAccessToken($expiresIn);
            $this->cacheRefreshToken(self::REFRESH_TOKEN_TIMEOUT);

            return $this->accessToken;
        } catch (\Exception $e) {
            return null;
        }
    }
}