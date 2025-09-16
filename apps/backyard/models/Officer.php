<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 6/2/16
 * Time: 11:17 AM
 */
namespace Backyard\Models;

class Officer extends BaseModel
{

    /**
     * @param String $code - Google auth code
     * @return mixed
     */
    public function authenticate($code)
    {
        /*
         * This was done to temporarily by pass merchant gateway
         *
        $payload = ['code' => $code];
        $query = $this->di()->getGraphqlClient()->getQuery("merchant", "authenticate", $payload);
        $response = $this->di()->getGraphqlClient()->sendRequest($query);
        if ($this->di()->getGraphqlClient()->getErrors()){
            return $this->di()->getGraphqlClient()->getErrors();
        }
        return json_decode($response['login']['token'], true);
        */

        $payload = $this->postRequest('v3/officers/authenticate', ['code' => $code]);
        return $payload['data'];
    }
}