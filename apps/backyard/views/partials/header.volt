
<!DOCTYPE html>
<html class="no-js css-menubar" lang="en" ng-app="ShqAdmin">
<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=0, minimal-ui">
    <meta name="description" content="SellerHQ admin portal">
    <meta name="author" content="">
    <title>SHQ Admin | Dashboard</title>
    <link rel="apple-touch-icon" href="/ui/mmenu/assets/images/apple-touch-icon.png">
    <link rel="shortcut icon" href="/ui/mmenu/assets/images/favicon.ico">
    <!-- Stylesheets -->
    <link rel="stylesheet" href="/ui/global/css/bootstrap.min.css">
    <link rel="stylesheet" href="/ui/global/css/bootstrap-extend.min.css">
    <link rel="stylesheet" href="/ui/mmenu/assets/css/site.min.css">
    <!-- Plugins -->
    <link rel="stylesheet" href="/ui/global/vendor/animsition/animsition.css">
    <link rel="stylesheet" href="/ui/global/vendor/asscrollable/asScrollable.css">
    <link rel="stylesheet" href="/ui/global/vendor/switchery/switchery.css">
    <link rel="stylesheet" href="/ui/global/vendor/intro-js/introjs.css">
    <link rel="stylesheet" href="/ui/global/vendor/slidepanel/slidePanel.css">
    <link rel="stylesheet" href="/ui/global/vendor/jquery-mmenu/jquery-mmenu.css">
    <link rel="stylesheet" href="/ui/global/vendor/flag-icon-css/flag-icon.css">
    <link rel="stylesheet" href="/ui/global/vendor/jvectormap/jquery-jvectormap.css">
    <link rel="stylesheet" href="/ui/mmenu/assets/examples/css/dashboard/v1.css">
    <link rel="stylesheet" href="/ui/global/vendor/morris-js/morris.css">
    <link rel="stylesheet" href="/ui/style/shq-admin.css">
    <link rel="stylesheet" href="/ui/mmenu/assets/examples/css/dashboard/analytics.css">
    <link rel="stylesheet" href="/ui/global/vendor/gauge-js/gauge.css">

    <link rel="stylesheet" href="/ui/global/vendor/typeahead-js/typeahead.css">
    <link rel="stylesheet" href="/ui/global/vendor/flag-icon-css/flag-icon.css">
    <link rel="stylesheet" href="/ui/global/vendor/webui-popover/webui-popover.css">
    <link rel="stylesheet" href="/ui/global/vendor/icheck/icheck.css">

    <link rel="stylesheet" href="/css/nv.d3.min.css">
    <!-- Fonts -->
    <link rel="stylesheet" href="/ui/global/fonts/weather-icons/weather-icons.css">
    <link rel="stylesheet" href="/ui/global/fonts/web-icons/web-icons.min.css">
    <link rel="stylesheet" href="/ui/global/fonts/brand-icons/brand-icons.min.css">
    <link rel='stylesheet' href='http://fonts.googleapis.com/css?family=Roboto:300,400,500,300italic'>
    <link rel='stylesheet' href="/ui/global/fonts/font-awesome/font-awesome.min.css?v2.2.0">


    <link rel="stylesheet" href="/bower_components/eonasdan-bootstrap-datetimepicker/build/css/bootstrap-datetimepicker.min.css" />
    <!--[if lt IE 9]>
    <script src="/ui/global/vendor/html5shiv/html5shiv.min.js"></script>
    <![endif]-->
    <!--[if lt IE 10]>
    <script src="/ui/global/vendor/media-match/media.match.min.js"></script>
    <script src="/ui/global/vendor/respond/respond.min.js"></script>
    <![endif]-->
    <!-- Scripts -->
    <script src="/ui/global/vendor/modernizr/modernizr.js"></script>
    <script src="/ui/global/vendor/breakpoints/breakpoints.js"></script>
    <link rel="stylesheet" type="text/css" href="/bower_components/ngprogress/ngProgress.css">
    <link rel="stylesheet" href="/ui/global/css/toggle-button.css">
    <link rel='stylesheet' href='/bower_components/textAngular/dist/textAngular.css'>
    <style type="text/css">
        .info-panel a {
            text-decoration : none !important;
        }
        .loader_screen {
            width:100%;
            height:100%;
            position:fixed;
            top:0;
            left:0;
            background-color:rgba(0,0,0,0.8);
            overflow:hidden;
            z-index:2000;
        }
        .alert-bar {
        width: calc(100% - 253px);
            margin-left: 255px;
            position: fixed;
            z-index: 100;

        }
    </style>
    <script>
        Breakpoints();
        var ShqAdmin = {{officerJSON}};
        var __Config = {{config}};
    </script>
    <base href="/"></base>
</head>
<body class="site-navbar-small dashboard site-menubar-keep site-menubar-unfold">
<!--[if lt IE 8]>
<p class="browserupgrade">You are using an <strong>outdated</strong> browser. Please <a href="http://browsehappy.com/">upgrade your browser</a> to improve your experience.</p>
<![endif]-->
<!-- Generic Controller -->
<span ng-controller="GenericController as gCtrl">
<div ng-init="gCtrl.showAlert=false" ng-show="gCtrl.showAlert" class="alert-bar alert dark  alert-dismissible [[gCtrl.Alert.type]]" role="alert" style="z-index:2000;">
                  <button type="button" class="close" ng-click="gCtrl.onCloseBtnAlert()">
                    <span aria-hidden="true">×</span>
                  </button>
                  [[gCtrl.Alert.message]]
                </div>
<div ng-init="gCtrl.showloader=false" ng-show="gCtrl.showloader" class="loader_screen vertical-align text-center">
    <div class="loader loader-default vertical-align-middle" ></div>
</div>
<shq-modal ng-show="gCtrl.showmodal" on-close-btn-clicked="gCtrl.onCloseBtnClicked()" template=[[gCtrl.modal.template]] data=gCtrl.modal.data></shq-modal>
<task-manager-modal ng-show="gCtrl.show_bulk_operation"  on-close-btn-clicked="gCtrl.closeBulkModal()" data=gCtrl.bulkModal.data></task-manager-modal>
</span>
<!-- End of Generic Controller  -->
<nav class="site-navbar navbar navbar-default navbar-fixed-top navbar-mega" role="navigation">
    <div class="navbar-header">
        <button type="button" class="navbar-toggle hamburger hamburger-close navbar-toggle-left hided"
                data-toggle="menubar">
            <span class="sr-only">Toggle navigation</span>
            <span class="hamburger-bar"></span>
        </button>
        <button type="button" class="navbar-toggle collapsed" data-target="#site-navbar-collapse"
                data-toggle="collapse">
            <i class="icon wb-more-horizontal" aria-hidden="true"></i>
        </button>
        <div class="navbar-brand navbar-brand-center site-gridmenu-toggle" data-toggle="gridmenu">
            <img class="navbar-brand-logo" src="../ui/mmenu/assets/images/logo.png" title="SHQAdmin">
            <span class="navbar-brand-text hidden-xs"> SHQ Admin</span>
        </div>
        <button type="button" class="navbar-toggle collapsed" data-target="#site-navbar-search"
                data-toggle="collapse">
            <span class="sr-only">Toggle Search</span>
            <i class="icon wb-search" aria-hidden="true"></i>
        </button>
    </div>
    <div class="navbar-container container-fluid">
        <!-- Navbar Collapse -->
        <div class="collapse navbar-collapse navbar-collapse-toolbar" id="site-navbar-collapse">
            <!-- Navbar Toolbar -->
            <ul class="nav navbar-toolbar">
                <!-- <li class="hidden-float" id="toggleMenubar">
                    <a data-toggle="menubar" href="#" role="button">
                        <i class="icon hamburger hamburger-arrow-left">
                            <span class="sr-only">Toggle menubar</span>
                            <span class="hamburger-bar"></span>
                        </i>
                    </a>
                </li> -->
                <li class="hidden-xs" id="toggleFullscreen">
                    <a class="icon icon-fullscreen" data-toggle="fullscreen" href="#" role="button">
                        <span class="sr-only">Toggle fullscreen</span>
                    </a>
                </li>
                <li class="hidden-float">
                    <a class="icon wb-search" data-toggle="collapse" href="#" data-target="#site-navbar-search"
                       role="button">
                        <span class="sr-only">Toggle Search</span>
                    </a>
                </li>
                <li class="dropdown dropdown-fw dropdown-mega">
                    <a class="dropdown-toggle" data-toggle="dropdown" href="#" aria-expanded="false"
                       data-animation="fade" role="button">Mega <i class="icon wb-chevron-down-mini" aria-hidden="true"></i></a>
                    <ul class="dropdown-menu" role="menu">
                        <li role="presentation">
                            <div class="mega-content">
                                <div class="row">
                                    <div class="col-sm-4">
                                        <h5>UI Kit</h5>
                                        <ul class="blocks-2">
                                            <li class="mega-menu margin-0">
                                                <ul class="list-icons">
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="advanced/animation.html">Animation</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/buttons.html">Buttons</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/colors.html">Colors</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/dropdowns.html">Dropdowns</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/icons.html">Icons</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="advanced/lightbox.html">Lightbox</a>
                                                    </li>
                                                </ul>
                                            </li>
                                            <li class="mega-menu margin-0">
                                                <ul class="list-icons">
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/modals.html">Modals</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/panel-structure.html">Panels</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="structure/overlay.html">Overlay</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="/uikit/tooltip-popover.html ">Tooltips</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="advanced/scrollable.html">Scrollable</a>
                                                    </li>
                                                    <li><i class="wb-chevron-right-mini" aria-hidden="true"></i>
                                                        <a href="uikit/typography.html">Typography</a>
                                                    </li>
                                                </ul>
                                            </li>
                                        </ul>
                                    </div>
                                    <div class="col-sm-4">
                                        <h5>Media
                                            <span class="badge badge-success">4</span>
                                        </h5>
                                        <ul class="blocks-3">
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                            <li>
                                                <a class="thumbnail margin-0" href="javascript:void(0)">
                                                    <img class="width-full" src="../ui/global/photos/placeholder.png" alt="..." />
                                                </a>
                                            </li>
                                        </ul>
                                    </div>
                                    <div class="col-sm-4">
                                        <h5 class="margin-bottom-0">Accordion</h5>
                                        <!-- Accordion -->
                                        <div class="panel-group panel-group-simple" id="siteMegaAccordion" aria-multiselectable="true"
                                             role="tablist">
                                            <div class="panel">
                                                <div class="panel-heading" id="siteMegaAccordionHeadingOne" role="tab">
                                                    <a class="panel-title" data-toggle="collapse" href="#siteMegaCollapseOne" data-parent="#siteMegaAccordion"
                                                       aria-expanded="false" aria-controls="siteMegaCollapseOne">
                                                        Collapsible Group Item #1
                                                    </a>
                                                </div>
                                                <div class="panel-collapse collapse" id="siteMegaCollapseOne" aria-labelledby="siteMegaAccordionHeadingOne"
                                                     role="tabpanel">
                                                    <div class="panel-body">
                                                        De moveat laudatur vestra parum doloribus labitur sentire partes, eripuit praesenti
                                                        congressus ostendit alienae, voluptati ornateque
                                                        accusamus clamat reperietur convicia albucius.
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="panel">
                                                <div class="panel-heading" id="siteMegaAccordionHeadingTwo" role="tab">
                                                    <a class="panel-title collapsed" data-toggle="collapse" href="#siteMegaCollapseTwo"
                                                       data-parent="#siteMegaAccordion" aria-expanded="false"
                                                       aria-controls="siteMegaCollapseTwo">
                                                        Collapsible Group Item #2
                                                    </a>
                                                </div>
                                                <div class="panel-collapse collapse" id="siteMegaCollapseTwo" aria-labelledby="siteMegaAccordionHeadingTwo"
                                                     role="tabpanel">
                                                    <div class="panel-body">
                                                        Praestabiliorem. Pellat excruciant legantur ullum leniter vacare foris voluptate
                                                        loco ignavi, credo videretur multoque choro fatemur
                                                        mortis animus adoptionem, bello statuat expediunt
                                                        naturales.
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="panel">
                                                <div class="panel-heading" id="siteMegaAccordionHeadingThree" role="tab">
                                                    <a class="panel-title collapsed" data-toggle="collapse" href="#siteMegaCollapseThree"
                                                       data-parent="#siteMegaAccordion" aria-expanded="false"
                                                       aria-controls="siteMegaCollapseThree">
                                                        Collapsible Group Item #3
                                                    </a>
                                                </div>
                                                <div class="panel-collapse collapse" id="siteMegaCollapseThree" aria-labelledby="siteMegaAccordionHeadingThree"
                                                     role="tabpanel">
                                                    <div class="panel-body">
                                                        Horum, antiquitate perciperet d conspectum locus obruamus animumque perspici probabis
                                                        suscipere. Desiderat magnum, contenta poena desiderant
                                                        concederetur menandri damna disputandum corporum.
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <!-- End Accordion -->
                                    </div>
                                </div>
                            </div>
                        </li>
                    </ul>
                </li>
            </ul>
            <!-- End Navbar Toolbar -->
            <!-- Navbar Toolbar Right -->
            <ul class="nav navbar-toolbar navbar-right navbar-toolbar-right">
                <li class="dropdown">
                    <a class="dropdown-toggle" data-toggle="dropdown" href="javascript:void(0)" data-animation="scale-up"
                       aria-expanded="false" role="button">
                        <span class="flag-icon flag-icon-ng"></span>
                    </a>
                    <ul class="dropdown-menu" role="menu">
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem">
                                <span class="flag-icon flag-icon-gb"></span> English</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem">
                                <span class="flag-icon flag-icon-fr"></span> French</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem">
                                <span class="flag-icon flag-icon-cn"></span> Chinese</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem">
                                <span class="flag-icon flag-icon-de"></span> German</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem">
                                <span class="flag-icon flag-icon-nl"></span> Dutch</a>
                        </li>
                    </ul>
                </li>
                <li class="dropdown">
                    <a class="navbar-avatar dropdown-toggle" data-toggle="dropdown" href="#" aria-expanded="false"
                       data-animation="scale-up" role="button">
              <span class="avatar avatar-online">
                <img src="{{officer['google_user_info']['picture']}}" alt="{{officer['google_user_info']['familyName']}} {{officer['google_user_info']['givenName']}}">
                <i></i>
              </span>
                    </a>
                    <ul class="dropdown-menu" role="menu">
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem"><i class="icon wb-user" aria-hidden="true"></i> {{officer['google_user_info']['familyName']}} {{officer['google_user_info']['givenName']}}</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem"><i class="icon wb-payment" aria-hidden="true"></i> Billing</a>
                        </li>
                        <li role="presentation">
                            <a href="javascript:void(0)" role="menuitem"><i class="icon wb-settings" aria-hidden="true"></i> Settings</a>
                        </li>
                        <li class="divider" role="presentation"></li>
                        <li role="presentation">
                            <a href="/logout" role="menuitem"><i class="icon wb-power" aria-hidden="true"></i> Logout</a>
                        </li>
                    </ul>
                </li>
                <li class="dropdown" style="display:none">
                    <a data-toggle="dropdown" href="javascript:void(0)" title="Notifications" aria-expanded="false"
                       data-animation="scale-up" role="button">
                        <i class="icon wb-bell" aria-hidden="true"></i>
                        <span class="badge badge-danger up">5</span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-right dropdown-menu-media" role="menu">
                        <li class="dropdown-menu-header" role="presentation">
                            <h5>NOTIFICATIONS</h5>
                            <span class="label label-round label-danger">New 5</span>
                        </li>
                        <li class="list-group" role="presentation">
                            <div data-role="container">
                                <div data-role="content">
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                                                <i class="icon wb-order bg-red-600 white icon-circle" aria-hidden="true"></i>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">A new order has been placed</h6>
                                                <time class="media-meta" datetime="2016-06-12T20:50:48+08:00">5 hours ago</time>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                                                <i class="icon wb-user bg-green-600 white icon-circle" aria-hidden="true"></i>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Completed the task</h6>
                                                <time class="media-meta" datetime="2016-06-11T18:29:20+08:00">2 days ago</time>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                                                <i class="icon wb-settings bg-red-600 white icon-circle" aria-hidden="true"></i>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Settings updated</h6>
                                                <time class="media-meta" datetime="2016-06-11T14:05:00+08:00">2 days ago</time>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                                                <i class="icon wb-calendar bg-blue-600 white icon-circle" aria-hidden="true"></i>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Event started</h6>
                                                <time class="media-meta" datetime="2016-06-10T13:50:18+08:00">3 days ago</time>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                                                <i class="icon wb-chat bg-orange-600 white icon-circle" aria-hidden="true"></i>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Message received</h6>
                                                <time class="media-meta" datetime="2016-06-10T12:34:48+08:00">3 days ago</time>
                                            </div>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </li>
                        <li class="dropdown-menu-footer" role="presentation">
                            <a class="dropdown-menu-footer-btn" href="javascript:void(0)" role="button">
                                <i class="icon wb-settings" aria-hidden="true"></i>
                            </a>
                            <a href="javascript:void(0)" role="menuitem">
                                All notifications
                            </a>
                        </li>
                    </ul>
                </li>
                <li class="dropdown" style="display:none">
                    <a data-toggle="dropdown" href="javascript:void(0)" title="Messages" aria-expanded="false"
                       data-animation="scale-up" role="button">
                        <i class="icon wb-envelope" aria-hidden="true"></i>
                        <span class="badge badge-info up">3</span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-right dropdown-menu-media" role="menu">
                        <li class="dropdown-menu-header" role="presentation">
                            <h5>MESSAGES</h5>
                            <span class="label label-round label-info">New 3</span>
                        </li>
                        <li class="list-group" role="presentation">
                            <div data-role="container">
                                <div data-role="content">
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                          <span class="avatar avatar-sm avatar-online">
                            <img src="../ui/global/portraits/2.jpg" alt="..." />
                            <i></i>
                          </span>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Mary Adams</h6>
                                                <div class="media-meta">
                                                    <time datetime="2016-06-17T20:22:05+08:00">30 minutes ago</time>
                                                </div>
                                                <div class="media-detail">Anyways, i would like just do it</div>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                          <span class="avatar avatar-sm avatar-off">
                            <img src="../ui/global/portraits/3.jpg" alt="..." />
                            <i></i>
                          </span>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Caleb Richards</h6>
                                                <div class="media-meta">
                                                    <time datetime="2016-06-17T12:30:30+08:00">12 hours ago</time>
                                                </div>
                                                <div class="media-detail">I checheck the document. But there seems</div>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                          <span class="avatar avatar-sm avatar-busy">
                            <img src="../ui/global/portraits/4.jpg" alt="..." />
                            <i></i>
                          </span>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">June Lane</h6>
                                                <div class="media-meta">
                                                    <time datetime="2016-06-16T18:38:40+08:00">2 days ago</time>
                                                </div>
                                                <div class="media-detail">Lorem ipsum Id consectetur et minim</div>
                                            </div>
                                        </div>
                                    </a>
                                    <a class="list-group-item" href="javascript:void(0)" role="menuitem">
                                        <div class="media">
                                            <div class="media-left padding-right-10">
                          <span class="avatar avatar-sm avatar-away">
                            <img src="../ui/global/portraits/5.jpg" alt="..." />
                            <i></i>
                          </span>
                                            </div>
                                            <div class="media-body">
                                                <h6 class="media-heading">Edward Fletcher</h6>
                                                <div class="media-meta">
                                                    <time datetime="2016-06-15T20:34:48+08:00">3 days ago</time>
                                                </div>
                                                <div class="media-detail">Dolor et irure cupidatat commodo nostrud nostrud.</div>
                                            </div>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </li>
                        <li class="dropdown-menu-footer" role="presentation">
                            <a class="dropdown-menu-footer-btn" href="javascript:void(0)" role="button">
                                <i class="icon wb-settings" aria-hidden="true"></i>
                            </a>
                            <a href="javascript:void(0)" role="menuitem">
                                See all messages
                            </a>
                        </li>
                    </ul>
                </li>
                <!--<li id="toggleChat">
				  <a data-toggle="site-sidebar" href="javascript:void(0)" title="Chat" data-url="../ui/site-sidebar.tpl">
					   <i class="icon wb-chat" aria-hidden="true"></i>
				   </a>
                </li>-->
            </ul>
            <!-- End Navbar Toolbar Right -->
        </div>
        <!-- End Navbar Collapse -->
        <!-- Site Navbar Seach -->
        <div class="collapse navbar-search-overlap" id="site-navbar-search">
            <form role="search">
                <div class="form-group">
                    <div class="input-search">
                        <i class="input-search-icon wb-search" aria-hidden="true"></i>
                        <input type="text" class="form-control" name="site-search" placeholder="Search...">
                        <button type="button" class="input-search-close icon wb-close" data-target="#site-navbar-search"
                                data-toggle="collapse" aria-label="Close"></button>
                    </div>
                </div>
            </form>
        </div>
        <!-- End Site Navbar Seach -->
    </div>
</nav>
<div class="site-menubar">
    {{ component.menu.renderSideNav(identifier) }}
    <ul class="site-menu ">
        <li class="site-menu-item has-sub">
            <a href="Trading-dashbaord.html">
                <i class="site-menu-icon wb-grid-9" aria-hidden="true"></i>
                <span class="site-menu-title">Dashboard <span class="badge badge-success">2</span></span>
                <div class="site-menu-badge">
                </div>
            </a>
        </li>

        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-layout" aria-hidden="true"></i>
                <span class="site-menu-title">Stores</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Manage Stores</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Stores Reports</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Extended</span>
                    </a>
                    {{ component.menu.renderSideNav(identifier) }}
                </li>

            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-shopping-cart" aria-hidden="true"></i>
                <span class="site-menu-title">Orders</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item has-sub">
                    <a href="javascript:void(0)">
                        <span class="site-menu-title">Manage Orders</span>
                        <span class="site-menu-arrow"></span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="pages/faq.html">
                        <span class="site-menu-title">Orders Reports</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-list" aria-hidden="true"></i>
                <span class="site-menu-title">Products</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item has-sub">
                    <a href="javascript:void(0)">
                        <span class="site-menu-title">Manage Products</span>
                        <span class="site-menu-arrow"></span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Transactions Reports</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-payment" aria-hidden="true"></i>
                <span class="site-menu-title">Payments</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item hidden-xs site-tour-trigger">
                    <a href="javascript:void(0)">
                        <span class="site-menu-title">Manage Payments</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="advanced/animation.html">
                        <span class="site-menu-title">Transactions Reports</span>
                    </a>
                </li>

            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-inbox" aria-hidden="true"></i>
                <span class="site-menu-title">Messages</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Manage Messages</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Failed Messages</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-chat-text" aria-hidden="true"></i>
                <span class="site-menu-title">Reviews</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Manage Reviews</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="widgets/data.html">
                        <span class="site-menu-title">Reviews Reports</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-wrench" aria-hidden="true"></i>
                <span class="site-menu-title">Settings</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Order Life-Cycle Rules</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">SMS Settings</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Commissions</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Reasons</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="#">
                        <span class="site-menu-title">Authorize in Magento</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="forms/validation.html">
                        <span class="site-menu-title">Drop-off Locations</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="forms/masks.html">
                        <span class="site-menu-title">Manage Holidays</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="forms/editable.html">
                        <span class="site-menu-title">Delivery Settings</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-users" aria-hidden="true"></i>
                <span class="site-menu-title">Sellers</span>
                <span class="site-menu-arrow"></span>
            </a>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-file" aria-hidden="true"></i>
                <span class="site-menu-title">Adverts</span>
                <span class="site-menu-arrow"></span>
            </a>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-stats-bars" aria-hidden="true"></i>
                <span class="site-menu-title">Reports</span>
                <span class="site-menu-arrow"></span>
            </a>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-user" aria-hidden="true"></i>
                <span class="site-menu-title">Admin</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="apps/contacts/contacts.html">
                        <span class="site-menu-title">Admin Users</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="apps/calendar/calendar.html">
                        <span class="site-menu-title">Admin User Profile</span>
                    </a>
                </li>
                <li class="site-menu-item">
                    <a class="animsition-link" href="apps/notebook/notebook.html">
                        <span class="site-menu-title">Permissions</span>
                    </a>
                </li>
            </ul>
        </li>
        <li class="site-menu-item has-sub">
            <a href="javascript:void(0)">
                <i class="site-menu-icon wb-plus-circle" aria-hidden="true"></i>
                <span class="site-menu-title">Health</span>
                <span class="site-menu-arrow"></span>
            </a>
            <ul class="site-menu-sub">
                <li class="site-menu-item">
                    <a class="animsition-link" href="sync-dashboard.html">
                        <span class="site-menu-title">Sync Dashboard</span>
                    </a>
                </li>
            </ul>
        </li>
    </ul>
</div>
