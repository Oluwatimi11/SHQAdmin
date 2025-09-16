<?php

/**
 * Created by PhpStorm.
 * User: Femson Adeyeye
 * Date: 5/24/2016
 * Time: 11:48 AM
 */
class Util
{

    /**
     * Gets value from array or object
     * Copied from Yii2 framework
     * @link http://www.yiiframework.com/
     * @copyright Copyright (c) 2008 Yii Software LLC
     * @license http://www.yiiframework.com/license/
     * @param      $array
     * @param      $key
     * @param null $default
     * @return null
     */
    public static function getValue($array, $key, $default = null)
    {
        if (empty($array)) {
            return $default;
        }
        if ($key instanceof \Closure) {
            return $key($array, $default);
        }
        if (is_array($key)) {
            $lastKey = array_pop($key);
            foreach ($key as $keyPart) {
                $array = static::getValue($array, $keyPart);
            }
            $key = $lastKey;
        }
        if (is_array($array) && array_key_exists($key, $array)) {
            return $array[$key];
        }
        if (($pos = strrpos($key, '.')) !== false) {
            $array = static::getValue($array, substr($key, 0, $pos), $default);
            $key = substr($key, $pos + 1);
        }
        if (is_object($array) && property_exists($array, $key)) {
            return $array->$key;
        } elseif (is_array($array)) {
            return array_key_exists($key, $array) ? $array[$key] : $default;
        } else {
            return $default;
        }
    }

    /**
     * Checks if a string is empty and sets the default if it's not
     * @param        $string
     * @param string $default
     * @return string
     */
    public static function checkEmpty($string, $default = "")
    {
        return empty(trim($string)) ? $default : $string;
    }

    /**
     * Get's the display value from array, shows default if not exists
     * @param        $array
     * @param        $key
     * @param string $default
     * @return string
     * @useage Util::getDisplayValue($user, "email", "N/A");
     */
    public static function getDisplayValue($array, $key, $default = "")
    {
        return self::checkEmpty(self::getValue($array, $key), $default);
    }

    /**
     * Get's the display value from array, shows default if not exists
     * @param              $array
     * @param        array $keys
     * @param string       $default
     * @return string
     * @useage Util::getMultiDisplayValue($user, array("firstname","lastname"), "N/A");
     */
    public static function getMultiDisplayValue($array, array $keys, $default = "")
    {
        $result = array();
        foreach ($keys as $key) {
            $result[] = self::getValue($array, $key);
        }
        return self::checkEmpty(implode(" ", $result), $default);
    }

}