<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 5/27/16
 * Time: 12:44 PM
 */
namespace Backyard\Components;

use \Phalcon\Mvc\User\Component as Component;

class Frame extends Component {
    public $FRAME_TYPE_FULL = 'col-lg-12 col-md-12 col-sm-12 col-xs-12';
    public $FRAME_TYPE_THREE_QUARTER = 'col-lg-9 col-md-12 col-sm-12 col-xs-12';
    public $FRAME_TYPE_HALF = 'col-lg-6 col-md-6 col-sm-12 col-xs-12';
    public $FRAME_TYPE_ONE_QUARTER = 'col-lg-3 col-md-6 col-sm-12 col-xs-12';
}