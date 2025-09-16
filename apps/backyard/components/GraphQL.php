<?php

namespace Backyard\Components;

use GuzzleHttp\Client as Client;

class GraphQL {

    private $url;

    private $guzzleClient;

    private $query = '';

    private $options;

    private $errors = [];

    private $setTokenHeader = true;


    /**
     * GraphQL constructor.
     * @param string $url
     */
    public function __construct($url = '')
    {
        $this->url = $url;
        $this->setHeader('Content-Type', 'application/graphql');
        $this->guzzleClient = new Client(['base_url' => $this->url]);
    }

    protected function di()
    {
        return \Phalcon\DI\FactoryDefault::getDefault();
    }

    /**
     * Send a mutate query to the GraphQL server
     *
     * @param $mutateString
     * @return bool
     */
    public function sendRequest($mutateString) {
        $this->options['body'] = $mutateString;
        $this->setTokenHeader();
        $response = $this->guzzleClient->post($this->url, $this->options)->getBody()->getContents();
        $responseObject = json_decode($response, true);
        if (!empty($responseObject['errors'])) {
            return $this->errors = $responseObject['errors'][0];
        }
        if (!empty($responseObject['data'])) {
            return $responseObject['data'];
        }
        return false;
    }


    /**
     * Set a header value
     *
     * @param $key
     * @param $value
     */
    private function setHeader($key, $value) {
        $this->options['headers'][$key] = $value;
    }

    /**
     * Set token header
     */
    private function setTokenHeader() {
        $identifier = $this->di()->getComponent()->cache->getIdentifier();
        if (!is_null($this->di()->getComponent())) {
            $token = $this->di()->getComponent()->cache->fetchFromCache('access_token_'.$identifier);
            if (isset($token) && $this->setTokenHeader) {
                $this->setHeader('X-User-Token', $token);
            }
        }
    }

    /**
     * Unset user token
     */
    public function unsetUserToken() {
        $this->setTokenHeader = false;
    }

    /**
     * Get query string from from GraphQL endpoints
     *
     * @param $group
     * @param $endpoint
     * @param array $params
     * @return mixed|string
     * @throws \Exception
     */
    public function getQuery($group, $endpoint, $params = []) {
        $fileName = BASE_DIR . DIRECTORY_SEPARATOR . "apps/backyard/graphql/$group.php";
        if (!file_exists($fileName)) {
            throw new \Exception("File not found");
        }
        $endpoints = include "$fileName";
        if (!isset($endpoints[$endpoint])) {
            throw new \Exception("Endpoint does not exist");
        }
        $queryTemplate = $endpoints[$endpoint]['query'];
        $requiredParams = $endpoints[$endpoint]['params'];
        if ($this->validateParams($requiredParams, $params)) {
            $this->query =  $this->injectParams($queryTemplate, $params);
        } else {
            $this->errors = ['status' => 'error', 'message' => 'Invalid params'];
        }
        return $this->query;
    }

    /**
     * Inject params into query template
     *
     * @param $template
     * @param $params
     * @return mixed
     */
    public function injectParams($template, $params) {
        foreach ($params as $key => $value) {
            $template = str_replace("[[$key]]", $value, $template);
        }
        return $template;
    }

    /**
     * Validate params to be injected into query template
     *
     * @param $requiredParams
     * @param $dataParams
     * @return bool
     */
    public function validateParams($requiredParams, $dataParams){
        foreach ($requiredParams as $requiredParam){
            if (empty($dataParams[$requiredParam])) {
                return false;
            }
        }
        return true;
    }

    /**
     * Return response errors
     *
     * @return array
     */
    public function getErrors() {
        return $this->errors;
    }

    /**
     * Return payload key
     *
     * @param $endpoint
     * @return mixed
     */
    public function getPayloadKey($endpoint){
        $val = explode('_', $endpoint);
        $secondWord = ucfirst($val[1]);
        return $val[0] . $secondWord;
    }
}