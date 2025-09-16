<?php
/**
 * Created by PhpStorm.
 * User: akin.akindolani
 * Date: 5/25/16
 * Time: 12:26 PM
 */
namespace Backyard\Components;
use Phalcon\Tag;
use \Phalcon\Mvc\User\Component as Component;


class Menu extends Component
{
    protected $sideMenu = [
        [
            'label' => 'Dashboard',
            'href' => '#',
            'target' => '',
            'has_sub' => true,
            'class' => 'site-menu-item',
            'badge' => ['count' => 2, 'label' => '', 'badge_class' => ''],
            'sub_menu' => [
                ['label' => 'Dashboard',
                    'href' => '#',
                    'has_sub' => true,
                    'target' => '',
                    'class' => 'site-menu-item',
                    'badge' => ['count' => 2, 'label' => '', 'badge_class' => ''],
                ],
                ['label' => 'Dashboard',
                    'href' => '#',
                    'has_sub' => true,
                    'target' => '',
                    'class' => 'site-menu-item',
                    'badge' => ['count' => 2, 'label' => '', 'badge_class' => ''],
                    'sub_menu' => [
                        ['label' => 'Dashboard',
                            'href' => '#',
                            'has_sub' => true,
                            'target' => '',
                            'class' => 'site-menu-item',
                            'badge' => ['count' => 2, 'label' => '', 'badge_class' => '']],
                        ['label' => 'Dashboard',
                            'href' => '#',
                            'has_sub' => true,
                            'target' => '',
                            'class' => 'site-menu-item',
                            'badge' => ['count' => 2, 'label' => '', 'badge_class' => '']]]

                ]
            ]
        ],[
            'label' => 'Dashboard',
            'href' => '#',
            'has_sub' => true,
            'target' => '',
            'class' => 'site-menu-item',
            'badge' => ['count' => 4, 'label' => '', 'badge_class' => ''],
            'sub_menu' => []
        ],[
            'label' => 'Dashboard',
            'href' => '/demo',
            'has_sub' => true,
            'target' => 'container',
            'class' => 'site-menu-item',
            'badge' => ['count' => 1, 'label' => '', 'badge_class' => ''],
            'sub_menu' => []
        ],
    ];
    protected $topMenu = [];
    protected $identifier = 'officer';

    public function renderTopMenu()
    {
        $cache = $this->getDI()->getShared('viewCache');
        $menu = $cache->get('admin-menu');
        if(!$menu) {

            foreach ($this->sideMenu as $item)
            {
                
            }
            
        }
        echo $menu;

    }
    
    public function setMenu($menus) {
        $this->sideMenu = $menus;
    }
    
    public function getHomePage() {
        $page = unserialize($this->getDI()->getShared('cache')->get('menu_widgets'));

        if(is_array($page) && array_key_exists(1, $page)) {
            $widget = json_decode( $page[1][0]['parameters']);
            return $widget;
        }
        
        return null;
    }

    public function getWidgets($id) {
        $page = unserialize($this->getDI()->getShared('cache')->get('menu_widgets'));

        if(array_key_exists($id, $page)) {
            return $page[$id];
        }
        return [];
    }

    public function parseMenuData($menu_data, $identifier='officer') {
        if(empty($menu_data) || !is_array($menu_data)) {
            return null;
        }
        $this->identifier = $identifier;
        $temp_array = [];
        $menus = $menu_data['menu'];
        $menus_mapping = $menu_data['mapping'];
        $mapping_keys = array_keys($menus_mapping);

        foreach ($menus as $k => $menu) {
            if($menu['entity_id'] == '1'){ continue; }
            if($this->isSub($k, $menus_mapping )) {continue;}
            $menu['sub_menu'] = [];
            if(in_array($k, $mapping_keys)) {
                $menu['has_sub'] = true;
                foreach ($menus_mapping[$k] as $x => $v) {
                    $temp  = $menus[$x];
                    $temp['badge'] = ['count'=> 0, 'label' => '', 'badge_class' => ''];
                    $temp['class'] = 'site-menu-item';
                    $temp['icon'] = 'wb-shopping-cart';
                    array_push($menu['sub_menu'], $temp);
                    unset($temp);
                }
            }else{
                $menu['has_sub'] = false;
            }

            $menu['badge'] = ['count'=> 0, 'label' => '', 'badge_class' => ''];
            $menu['class'] = 'site-menu-item';
            array_push($temp_array, $menu);
        }
        $this->sideMenu = $temp_array;
        return $temp_array;
    }

    public function isSub($menu_id, $subject) {
        if(array_key_exists($menu_id, $subject)) {
            return false;
        }
        $keys = array_keys($subject);
        $check = false;
        foreach ($keys as $i => $k) {
            $temp_keys = array_keys($subject[$k]);
            $check = in_array($menu_id, $temp_keys) && $k != 1;
            if($check) { break;}
            unset($temp_keys);
        }
        return $check;
    }

    public function renderSideNav($identifier)
    {
        $cache = $this->getDI()->getShared('viewCache');
        $menu = $cache->get('admin-menu-'.$identifier);
        if(!$menu) {
            $menu = '';

            $menu .= '<ul class="site-menu">';
            $menu .= $this->renderItem($this->sideMenu);
            $menu .='</ul>';
            if ($menu) {
                $cache->save('admin-menu-'.$identifier, $menu, 60 * 60);
            }

        }
        return $menu;

    }

    protected function renderItem($items, $is_sub = false)
    {
        if(empty($items) || !is_array($items)){return '';}
        $menu_item = '';

        foreach ($items as $item) {
            $has_sub = $this->hasSub($item) ? 'has-sub' : '';
            $menu_item.= sprintf('<li class="%s">', isset($item['class']) ? $item['class'].' '.$has_sub : '');
            $menu_item.= '<a href="'.$item['href'].'">';
            if(!$is_sub) {
                $menu_item.= sprintf('<i aria-hidden="true" class="%s wb-grid-9">', isset($item['icon']) ? $item['icon'] : 'site-menu-icon').'</i>';
            }
            
            $menu_item.= !empty($item['label']) ? '<span  class="site-menu-title">'.$item['label'] : '';
            if(!empty($item['badge'])) {
                $menu_item.= !empty($item['badge']['badge_class']) ?
                    '<span  class="badge '.$item['badge']['badge_class'].'">'.!empty($item['badge']['count']) ? $item['badge']['count']:''
                        .$item['badge']['label'] :
                    '';
                $menu_item.='</span>';
                $menu_item.='<div class="site-menu-badge"></div>';
            }
            if($has_sub) {
                $menu_item.= '<span class="site-menu-arrow"></span>';
            }
            $menu_item.='</a>';
            if($has_sub) {
                $menu_item .= '<ul class="site-menu-sub">';
                $menu_item .= $this->renderItem($item['sub_menu'], true);
                $menu_item .='</ul>';
            }
            $menu_item.='</li>';
        }
        return $menu_item;
    }

    protected function hasSub($item)
    {
        return !empty($item['sub_menu']) && count($item['sub_menu']) > 0;
    }

}