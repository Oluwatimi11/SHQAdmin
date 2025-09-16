/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var merchantService = angular.module('ShqAdmin');

    merchantService.service('MerchantService', ['$resource' , 'MerchantCache', function($resource, MerchantCache) {
        var $req = $resource('/backyard/api/shqmw/v3/merchants/:type/:report?category_ids=[:category_ids]&to_date=:to_date&from_date:=from_date&order=:order&size=:size&status=:status&stats=:stats',{}, {
            getStats : {isArray:false, method:'GET', cache: MerchantCache, params:{
                type:'@type',
                report:'@report',
                category_ids:'@category_ids',
                order:'@order',
                size:'@size',
                to_date:'@to_date',
                from_date:'@from_date',
                status:'@status',
                stats : '@stats'
            }},
            getProducts: {
                isArray:false, method:'GET', cache: MerchantCache, params:{}
            }
        });

        var $qaReq = $resource('/backyard/api/shqmw/v3/merchants/bulk/qa', {}, {
            bulkQAUpdate : {
                method: 'PUT',
                isArray:false,
                synchronous: true,
                params: {}
            }
        });

        return {
            getStats:getStats,
            getPremiumStore : getPremiumStore,
            getProducts: getProducts,
            bulkQAUpdate: bulkQAUpdate
        };

        function bulkQAUpdate (params) {
            return $qaReq.bulkQAUpdate(params).$promise;
        }

        function getStats(params) {
            return $req.getStats(params).$promise;
        }
        
        function getProducts(params) {
            params.report = 'products';
            params.embed ='main_image';
            params.fields ='*,main_image.*,total_qty';
            return $req.getProducts(params).$promise;
        }

        function getPremiumStore(params) {
            params.type = 'stats';
            params.stats = JSON.stringify(params.stats);
            return $req.getStats(params).$promise;
        }
    }]);

    merchantService.factory('MerchantCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('merchantCache');
    }]);

}();