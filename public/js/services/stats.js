/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var productService = angular.module('ShqAdmin');

    productService.service('StatsService', ['$resource' , 'StatsCache', function($resource, StatsCache) {
        var $req = $resource('/backyard/api/shqmw/v3/reports/:type/:report?category_ids=[:category_ids]',{}, {
            getStats : {isArray:false, method:'GET', cache: StatsCache, params:{type:'@type',report:'@report',category_ids:'@category_ids'}}
        });
        return {
            getStats:getStats
        };

        
        function getStats(params) {
            return $req.getStats(params).$promise;
        }
    }]);


    productService.factory('StatsCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('statsCache')
    }]);

}();