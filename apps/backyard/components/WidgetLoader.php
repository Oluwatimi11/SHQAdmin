<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 5/27/16
 * Time: 12:38 PM
 */
namespace Backyard\Components;
use \Phalcon\Mvc\User\Component as Component;
use Backyard\Components\Frame;

class WidgetLoader extends Component {
    
    public function loadView($url, $frameType = null, $args= null) {
        $frame_id = uniqid('_frame');
        $frameType = $frameType == null ? Frame::FRAME_TYPE_ONE_QUARTER : $frameType;
        $frame = "<iframe id='".$frame_id."' onload='xWin.resizeFrame(this.id);' name='container' style='border:none;' src='".$url."'";
        $frame.= " class='".$frameType."'>";
        $frame.="</iframe>";
        return $frame;
    }
}