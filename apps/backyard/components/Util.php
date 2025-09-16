<?php
namespace Backyard\Components;

/**
 * Created by PhpStorm.
 * User: abdul-rahman.shitu
 * Date: 5/19/2016
 * Time: 1:51 PM
 */
class Util
{
    /**
     * This is used to fetch out nested data in an array
     * @param array $arr
     * @param string[] $path
     * @return mixed
     */
    public static function getInnerValue($arr, $path)
    {
        $value = $arr;
        if (is_array($arr)){
            if (!empty($path) && is_array($path)) {
                foreach ($path as $p) {
                    if (!is_array($value)) {
                        break;
                    }
                    if (!isset($value[$p])) {
                        return null;
                    }
                    $value = $value[$p];
                }
            } else {
                $value = null;
            }
        } else {
            $value = null;
        }
        return $value;
    }
}