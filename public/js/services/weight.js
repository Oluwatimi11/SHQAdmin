'use strict';
!function () {
    var weightService = angular.module('ShqAdmin');

    weightService.service('WeightService', ['$resource', 'WeightCache', function ($resource, WeightCache) {
        var $req= $resource('/backyard/api/shqmw/v3/weight/fee/:action/:weight_fee_id/:merchant_id/:weight_entity_id?page=:page&count=:count&fields=:fields&filters=:filters&group_by=:group_by&embed=:embed&order_by=:order_by',{}, {
            getWeights: {method:'GET', cache:WeightCache,synchronous:true, params: {action:'@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',group_by:'@group_by',order_by:'order_by=`from`'}},
            getWeight: {method:'GET',cache:WeightCache,synchronous:true, params:{weight_fee_id:'@weight_fee_id'}}
        });
        var $req_extended = $resource('/backyard/api/shqmw/v3/weight/fee/:action/:weight_fee_id/:update', {}, {
            createWeight: {method:'POST',synchronous:true, params:{action: 'create'}},
            updateWeight: {method:'PUT',synchronous:true, params:{weight_fee_id:'@param_id', update: 'update'}}
        });
        return {
            getWeights: getWeights,
            getWeight: getWeight,
            getWeightTypes: getWeightTypes,
            createWeight: createWeight,
            updateWeight: updateWeight
        };

        function getWeights(params) {
            return $req.getWeights(params).$promise;
        }
        function getWeight(params){
            return $req.getWeight(params).$promise;
        }
        function getWeightTypes(params) {
            return $req.getWeightTypes(params).$promise;
        }
        function createWeight(params) {
            return $req_extended.createWeight(params).$promise;
        }
        function updateWeight(params) {
            return $req_extended.updateWeight(params).$promise;
        }
    }]);
    
    weightService.factory('WeightCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('weightCache')
    }]);
}();