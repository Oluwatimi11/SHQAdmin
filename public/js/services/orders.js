/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var orderService = angular.module('ShqAdmin');

    orderService.service('OrderService', ['$resource' , 'OrdersCache', function($resource, OrdersCache) {
        var $salesReq = $resource('/backyard/api/shqmw/v3/orders/sales/request', {}, {
            shipOrder: {isArray: false, method: 'POST'}
        });

        var $req = $resource('/backyard/api/shqmw/v3/orders/:action?page=:page&count=:count&fields=:fields&filters=:filter&embed=:embed&:order_by&from_date=:from_date&to_date=:to_date',{}, {
            getOrders : {isArray:false, method:'GET', cache:OrdersCache,synchronous:true, params: {fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count', order_by :'order_by=created_date desc'}},
            getOrderDetail : {isArray:false, method:'GET', cache:OrdersCache,synchronous:true, params: {action: '@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page', order_by :'order_by=created_date desc'}},
            getStats : {isArray:false, method:'GET',synchronous:true,params:{action:'stats', from_date:'@from_date', to_date:'@to_date'}}
        });

        return {
            getOrders:getOrders,
            getStats:getStats,
            getOrderDetail: getOrderDetail,
            shipOrder: shipOrder
        };
        
        function getOrders(params) {
            return $req.getOrders(params).$promise;
        }
        
        function getStats(params) {
            return $req.getStats(params).$promise;
        }
        
        function getOrderDetail(params) {
            return $req.getOrderDetail(params).$promise;
        }

        function shipOrder(params) {
            return $salesReq.shipOrder(params).$promise;
        }
    }]);


    orderService.factory('OrdersCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('ordersCache')
    }]);

}();