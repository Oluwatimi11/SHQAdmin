'use strict';

!function() {
    var inventoryService = angular.module('ShqAdmin');

    inventoryService.service('InventoryService', ['$resource', 'InventoryServiceCache', function ($resource, InventoryServiceCache) {

        var $g_request = $resource('/backyard/api/shqmw/v3/inventory/:action/:group_id?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&:order_by',{}, {
            addGroup : {isArray:false, method:'POST', synchronous:false, params: { action: "@action"}},
            getGroups : {isArray:false, method:'GET', cache: InventoryServiceCache, synchronous:true, params: {action:'@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',order_by :'created_at desc'}},
            updateGroup : {isArray:false, method:'PUT', synchronous:true, params: {action:'@action', group_id:'@group_id'}},
            deleteGroup : {isArray:false, method:'PUT', synchronous:true, params: {action:'@action', group_id:'@group_id'}},
        });

        var $p_request = $resource('/backyard/api/shqmw/v3/inventory/:group_id/products/:action?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&:order_by',{}, {
            getGroupProducts : {isArray:false, method:'GET', cache: InventoryServiceCache, synchronous:true, params: {group_id: '@group_id', action:'@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',order_by :'created_at desc'}},
            addProductsToGroup: {isArray:false, method:'POST', synchronous:false, params: {group_id: '@group_id', action:'@action'}},
            deleteProduct: {isArray:false, method:'PUT', synchronous:false, params: {group_id: '@group_id', action:'@action'}}
        });

        var $r_request = $resource('/backyard/api/shqmw/v3/inventory/:group_id/officers/:action?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&:order_by',{}, {
            getGroupOfficers : {isArray:false, method:'GET', cache: InventoryServiceCache, synchronous:true, params: {group_id: '@group_id', action:'@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',order_by :'created_at desc'}},
            addOfficersToGroup: {isArray:false, method:'POST', synchronous:false, params: {group_id: '@group_id', action:'@action'}},
            deleteOfficer: {isArray:false, method:'PUT', synchronous:false, params: {group_id: '@group_id', action:'@action'}}
        });

        return {
            addGroup:addGroup,
            getGroups:getGroups,
            updateGroup: updateGroup,
            deleteGroup:deleteGroup,
            getGroupProducts:getGroupProducts,
            addProductsToGroup:addProductsToGroup,
            deleteProduct: deleteProduct,
            getGroupOfficers:getGroupOfficers,
            addOfficersToGroup:addOfficersToGroup,
            deleteOfficer: deleteOfficer
        };

        function addGroup(params) {
            return $g_request.addGroup(params).$promise;
        }

        function getGroups(params) {
            return $g_request.getGroups(params).$promise;
        }

        function updateGroup(params) {
            return $g_request.updateGroup(params).$promise;
        }

        function deleteGroup(params) {
            return $g_request.deleteGroup(params).$promise;
        }

        function getGroupProducts(params) {
            return $p_request.getGroupProducts(params).$promise;
        }

        function addProductsToGroup(params) {
            return $p_request.addProductsToGroup(params).$promise;
        }

        function deleteProduct(params) {
            return $p_request.deleteProduct(params).$promise;
        }

        function getGroupOfficers(params) {
            return $r_request.getGroupOfficers(params).$promise;
        }

        function addOfficersToGroup(params) {
            return $r_request.addOfficersToGroup(params).$promise;
        }

        function deleteOfficer(params) {
            return $r_request.deleteOfficer(params).$promise;
        }

    }]);


    inventoryService.factory('InventoryServiceCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('inventoryServiceCache')
    }]);
}();