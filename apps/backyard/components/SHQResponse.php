<?php

namespace Backyard\Components;

use Phalcon\Http\Response;

class SHQResponse extends Response
{
    /**
     * Key placeholders
     */
    const P_STATUS = 'status';
    const P_DATA = 'data';
    const P_MESSAGE = 'message';
    const P_CODE = 'code';

    /**
     * Standard status codes
     */
    const STATUS_OK = 'success';
    const STATUS_ERROR = 'error';

    /**
     * Format codes
     */
    const FORMAT_JSON = 1;
    const FORMAT_RAW = 2;

    /**
     * Sets content as a success
     *
     * @param mixed $data
     * @param int $format
     * @return $this
     */
    public function sendSuccess($data = '', $format = self::FORMAT_JSON)
    {
        $package = array(
            self::P_STATUS => self::STATUS_OK,
            self::P_DATA => $data
        );
        $this->setContentByFormat($package, $format);
        return $this;
    }

    /**
     * Sets content as a error
     *
     * @param string $message
     * @param string $code
     * @param array|null $data
     * @param int $format
     * @return $this
     */
    public function sendError($message, $code, $data=null, $format = self::FORMAT_JSON)
    {
        $package = array(
            self::P_STATUS => self::STATUS_ERROR,
            self::P_MESSAGE => $message,
            self::P_CODE => $code,
            self::P_DATA => $data
        );
        $this->setContentByFormat($package, $format);
        return $this;
    }

    /**
     * Sends raw responses
     * @param array $response
     * @param int $format
     * @return $this
     */
    public function sendRaw($response, $format = self::FORMAT_JSON)
    {
        $this->setContentByFormat($response, $format);
        return $this;
    }

    /**
     * Sets the content to conform with a particular data format
     *
     * @param mixed $content
     * @param int $format
     */
    private function setContentByFormat($content, $format)
    {
        switch ($format) {
            case self::FORMAT_JSON:
                $this->setContentType('application/json', 'UTF-8');
                $content = json_encode($content);
                break;
            case self::FORMAT_RAW:
            default:
                $this->setContentType('text/plain', 'UTF-8');
                break;
        }
        $this->setContent($content);
    }
}