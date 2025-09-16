/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var tradingService = angular.module('ShqAdmin');

    tradingService.service('TradingService', ['$resource' , 'TradingCache','MerchantService', function($resource, TradingCache,MerchantService) {
        var $req = $resource('/backyard/api/shqmw/v3/reports/:type/:report?category_ids=[:category_ids]&to_date=:to_date&from_date=:from_date&order=:order&size=:size&status=:status',{}, {
            getStats : {isArray:false, method:'GET', synchronous:true, cache: TradingCache, params:{
                type:'@type',
                report:'@report',
                category_ids:'@category_ids',
                order:'@order',
                size:'@size',
                to_date:'@to_date',
                from_date:'@from_date',
                status:'@status'
            }}
        });

        return {
            getStats:getStats,
            Merchant: {
                getOrderStats : getOrderStats,
                getHighestCancellationStore : getHighestCancellationStore
            },
            Product : {
                getTopSellingProducts: getTopSellingProducts,
                getTopSellingStores: getTopSellingStores
            }
        };


        function getStats(params) {
            return $req.getStats(params).$promise;
        }

        function getOrderStats(params) {
            params.type = 'sales';
            params.report = 'status';
            return $req.getStats(params).$promise;
        }

        function getHighestCancellationStore(params) {
            params.type = 'sales';
            params.report = 'merchants';
            params.status = 'canceled';
            return $req.getStats(params).$promise;
        }

        function getTopSellingProducts(params) {
            params.type = 'sales';
            params.report = 'products';
            params.size = typeof params.size == 'undefined' ? 20 : params.size;
            return $req.getStats(params).$promise;
        }

        function getTopSellingStores(params) {
            params.type = 'sales';
            params.report = 'merchants';
            params.status = 'delivered';
            params.size = typeof params.size == 'undefined' ? 20 : params.size;
            return $req.getStats(params).$promise;
        }
    }]);


    tradingService.factory('TradingCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('tradingCache')
    }]);

}();