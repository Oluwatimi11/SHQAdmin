/**
 * Created by akin.akindolani on 6/6/16.
 */

'use strict';
!function () {
    angular.uppercase=function(text){
        if(!text) {
            return text;
        }
        return text.toUpperCase();
    };

    angular.lowercase=function(text){
        if(!text) {
            return text;
        }
        return text.toLowerCase();
    };

    var app = angular.module('ShqAdmin.controllers', ['ngProgress','textAngular']);

    var main = angular.module('ShqAdmin', ['ngRoute', 'ShqAdmin.controllers','SellerHQ.directives','ngResource']);
    main.constant('BASE_URL', 'http://local.sellerhqmw.konga.com/');

    app.filter('nospaces', function () {
        return function (input) {
            return input.replace(' ', '');
        };
    });
    main.config(['$routeProvider', '$httpProvider', '$locationProvider', '$interpolateProvider',  function($routeProvider, $httpProvider, $locationProvider, $interpolateProvider){
        $routeProvider
            .when('/', {
                templateUrl : '/views/index.html',
                controller : 'DashboardController',
                controllerAs : 'dashboardCtrl'
            })
            .when('/trading', {
                templateUrl : '/views/trading/index.html',
                controller : 'TradingController',
                controllerAs : 'tradingCtrl'
            })
            .when('/charts', {
                templateUrl : '/views/charts.html',
                controller : 'DashboardController',
                controllerAs : 'chartCtrl'
            })
            .when('/orders', {
                templateUrl: '/views/orders/index.html',
                controller : 'OrderController',
                controllerAs : 'orderCtrl'
            })
            .when('/orders/detail/:order_id', {
                templateUrl: '/views/orders/order-detail.html',
                controller : 'orderDetailController',
                controllerAs : 'orderDetailCtrl'
            })
            .when('/orders/:param_filter', {
                templateUrl: '/views/orders/index.html',
                controller : 'OrderController',
                controllerAs : 'orderCtrl'
            })
            .when('/products', {
                templateUrl: '/views/products/index.html',
                controller : 'ProductController',
                controllerAs : 'productCtrl'
            })
            .when('/products/:status', {
                templateUrl: '/views/products/index.html',
                controller : 'ProductController',
                controllerAs : 'productCtrl'
            })
            .when('/products/detail/:product_id', {
                templateUrl: '/views/products/product-detail.html',
                controller : 'productDetailController',
                controllerAs : 'productDetailCtrl'
            })
            .when('/products/detail/:product_id/settings', {
                templateUrl: '/views/products/product-settings.html',
                controller : 'ProductSettingsController',
                controllerAs : 'productSettingCtrl'
            })
            .when('/stores', {
                templateUrl : '/views/stores/index.html',
                controller : 'StoreController',
                controllerAs : 'storeCtrl'
            })
            .when('/stores/:store_id', {
                templateUrl : '/views/stores/detail.html',
                controller : 'StoreDetailController',
                controllerAs : 'storeDetailCtrl'
            })
            .when('/stores/:store_id/:page', {
                templateUrl : function(url_params) { 
                    var template = "";
                    switch(url_params.page) {
                        case 'delivery-setting':
                            template = '/views/stores/delivery-setting.html';
                            break;
                        case 'wallet':
                            template = '/views/stores/wallet.html';
                            break;
                        case'settings':
                            template = '/views/stores/merchants-settings.html';
                            break;
                        case'paid-services':
                            template = '/views/stores/paid-services.html';
                            break;
                        case'paid-service-history':
                            template = '/views/stores/paid-service-history.html';
                            break;

                        default : template = '/views/stores/detail.html';
                    }
                    return template;
                }
            })
            .when('/warehouse', {
                templateUrl:function (params) {
                    return '/views/warehouse/warehouse.html';
                }
            })
            .when('/warehouse/:batch_type', {
                templateUrl:function (params) {
                    return '/views/warehouse/warehouse.html';
                }
            })
            .when('/warehouse/:batch_type/:batch_number', {
                templateUrl:function (params) {
                    return '/views/warehouse/batch-detail.html';
                },
                controller: 'WarehouseDetailController',
                controllerAs: 'vm'
            })
            .when('/invoices', {
                templateUrl : '/views/invoices/index.html',
                controller : 'InvoiceController',
                controllerAs : 'invoiceCtrl'
            })
            .when('/invoices/:invoice_id', {
                templateUrl : '/views/invoices/invoice_detail.html',
                controller : 'invoiceDetailController',
                controllerAs : 'vm'
            })
            .when('/configuration', {
                templateUrl : '/views/configurations/invoice.html'
            })
            .when('/configuration/:config/:service_id?', {
                templateUrl : function (params) {
                    var template = '';
                    switch (params.config) {
                        case 'invoice':
                            template = '/views/configurations/invoice.html';
                            break;
                        case 'vacation':
                            template = '/views/configurations/vacation.html';
                            break;
                        case 'suspension':
                            template = '/views/configurations/suspension.html';
                            break;
                        case 'category':
                            template = '/views/configurations/category_settings.html';
                            break;
                        case 'services':
                            template = '/views/configurations/services.html';
                            break;
                        case 'groups':
                            template = '/views/configurations/groups_setting.html';
                            break;
                        case 'notifications':
                            template = '/views/configurations/notification_settings.html';
                            break;
                        case 'product_settings':
                            template = '/views/configurations/product_settings.html';
                            break;
                        case 'customer_settings':
                            template = '/views/configurations/customer_settings.html';
                            break;
                        default:
                            template = '/views/configurations/index.html';
                            break;
                    }
                    return template;
                }
            })
            .when('/promo', {
                templateUrl : '/views/promo/index.html',
                controller : 'PromoController',
                controllerAs : 'promoCtrl'
            })
            .when('/promo/active-promo', {
                templateUrl : '/views/promo/active_promo.html',
                controller : 'PromoController',
                controllerAs : 'promoCtrl'
            })
            .when('/promo/:promo_id', {
                templateUrl : '/views/promo/promo_products.html',
                controller : 'PromoDetailsController',
                controllerAs : 'promoDetailsCtrl'
            })
            .when('/weight_fee', {
                templateUrl: './views/weights/global-weight.html',
                controller: 'WeightController',
                controllerAs: 'weightCtrl'
            })
            .when('/weight_fee/:entity_type', {
                templateUrl : function (params) {
                    var template = '';
                    switch (params.entity_type) {
                        case 'weights':
                            template = './views/weights/global-weight.html';
                            break;
                        case 'merchants':
                            template = './views/weights/merchant-weight.html';
                            break;
                        case 'products':
                            template = './views/weights/product-weight.html';
                            break;
                        default:
                            template = './views/weights/global-weight.html';
                            break;
                    }
                    return template;
                },
                controller: 'WeightController',
                controllerAs: 'weightCtrl'
            })
            .when('/weight_fee/:entity_type/:entity_type_id', {
                templateUrl : '/views/weights/add_view_merchant.html',
                controller: 'WeightController',
                controllerAs: 'weightCtrl'
            })
            .when('/management/:module?/:service_id?/:section?', {
                templateUrl : function (params) {
                    var template = '';
                    switch (params.module) {
                        case 'users':
                            template = '/views/management/users.html';
                            break;
                        case 'roles':
                            template = '/views/management/roles.html';
                            break;
                        default:
                            template = '/views/management/users.html';
                            break;
                    }
                    return template;
                }
            })
            .when('/bulk_actions', {
                templateUrl: '/views/bulk_actions/index.html',
                controller: 'BulkController',
                controllerAs: 'bulkCtrl'
            })
            .when('/content_management', {
                templateUrl: '/views/contentmanagement/blocks/index.html',
                controller: 'BlockController',
                controllerAs: 'blockCtrl'
            })
            .when('/content_management/blocks/:block_id/sections', {
                templateUrl: '/views/contentmanagement/sections/index.html',
                controller: 'SectionController',
                controllerAs: 'sectionCtrl'
            })
            .when('/content_management/blocks/:block_id/sections/:section_id/contents', {
                templateUrl: '/views/contentmanagement/contents/index.html',
                controller: 'ContentController',
                controllerAs: 'contentCtrl'
            })
            .when('/product_review', {
            templateUrl: '/views/product_review/index.html'
        })
            .when('/product_review/:officer_id', {
                templateUrl: '/views/product_review/officer_products.html'
            })
            .when('/logout', {
                templateUrl : function() {
                    window.location = '/logout';
                }
            })
            .when('/inventory', {
                templateUrl : '/views/inventory/stock.html'
            })
            .when('/inventory/:tabs', {
                templateUrl : function (params) {
                    var template = '';
                    switch (params.tabs) {
                        case 'stock':
                            template = '/views/inventory/stock.html';
                            break;
                        case 'threshold_groups':
                            template = '/views/inventory/threshold_groups.html';
                            break;
                        case 'admins':
                            template = '/views/inventory/admins.html';
                            break;
                        default:
                            template = '/views/inventory/index.html';
                            break;
                    }
                    return template;
                }
            })
            .when('/b2b/orders/:order_id', {
                templateUrl: '/views/b2b/order_list.html',
                controller : 'B2bOrderListController',
                controllerAs : 'b2bOrderListCtrl'
            })
            .when('/b2b/orders', {
            templateUrl: '/views/b2b/index.html',
            controller : 'B2bController',
            controllerAs : 'b2bCtrl'
        });

        $interpolateProvider.startSymbol('[[');
        $interpolateProvider.endSymbol(']]');

        $httpProvider.defaults.timeout = 30000;
        $httpProvider.interceptors.push('AUTHModifier');
        $locationProvider.html5Mode(true);
    }]);


}();