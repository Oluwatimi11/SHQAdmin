/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var productService = angular.module('ShqAdmin');

    productService.service('DataService', ['$resource' , 'DataCache', function($resource, DataCache) {
        var $req = $resource('/backyard/api/shqmw/v3/fulfilmenttypes',{}, {
            getFulfilmentTypes : {isArray:false, method:'GET', cache: DataCache}
        });
        return {
            getFulfilmentTypes:getFulfilmentTypes
        };


        function getFulfilmentTypes(params) {
            return $req.getFulfilmentTypes(params).$promise;
        }
    }]);


    productService.factory('DataCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('dataCache')
    }]);

}();