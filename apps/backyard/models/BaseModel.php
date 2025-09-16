<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 6/2/16
 * Time: 12:03 PM
 */
namespace Backyard\Models;

use Backyard\Components\KModel;

/**
 * Class BaseModel
 * @package Backyard\Models
 *
 */
abstract class BaseModel  {

    protected $model = null;

    protected $di;

    public function __construct($apiKey = 'shqmw')
    {
        $this->model = new KModel($apiKey);
        $this->di = $this->di();
    }


    protected function di()
    {
        return \Phalcon\DI\FactoryDefault::getDefault();
    }

    /**
     * Abstracts the POST request
     * @param $path string
     * @param $params array
     * @return array
     */
    protected function postRequest($path, $params) {
        return $this->model->request($path, ['json' => $params], 'POST');
    }

    /**
     * Abstracts the GET request
     * @param $path string
     * @param $params array
     * @return array
     */
    protected function getRequest($path, $params) {
        return $this->model->request($path,['json' => $params], 'GET');
    }

    /**
     * Abstracts the PUT request
     * @param $path string
     * @param $params array
     * @return array
     */
    protected function putRequest($path, $params) {
        return $this->model->request($path, ['json' => $params], 'PUT');
    }
    
}