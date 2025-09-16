/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var productService = angular.module('ShqAdmin');

    productService.service('PaidService', ['$resource' , 'PaidServiceCache', function($resource, PaidServiceCache) {
        var $request = $resource('/backyard/api/shqmw/v3/services/:plan_id/:section/:service_id/:identifier/:type?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&:order_by',{}, {
            getPaidServices: {isArray:false, method:'GET', synchronous:true, cache: PaidServiceCache},
            getGroups : {isArray:false, method:'GET', cache: PaidServiceCache, synchronous:true, params:{type:'@type',section:'@section',identifier:'@identifier'}},
            getAllConstraints: {isArray:false, method:'GET', synchronous:true, cache: PaidServiceCache, params:{section:'settings', identifier:'types'}},
            addGroup: {isArray:false,method:'POST',synchronous:true,cache:PaidServiceCache,params:{section:'@section'}},
            updateGroup: {isArray:false,method:'PUT',synchronous:true,cache:PaidServiceCache,params:{section:'@section',service_id:'@service_id'}},
            addPlan : {isArray:false,method:'POST', synchronous:true,cache:PaidServiceCache,params:{}},
            updatePlan : {isArray:false,method:'PUT', synchronous:true,cache:PaidServiceCache,params:{plan_id:'@plan_id'}},
            getPlanDetails : {isArray:false,method:'GET', synchronous:true,cache:PaidServiceCache,params:{}},
            getAllServiceConstraints: {isArray:false, method:'GET', synchronous:true, cache: PaidServiceCache, params:{section:'@section', identifier:'settings'}},
            updateServiceSettings: {method:'PUT', synchronous:true, params:{section:'@section', identifier:'settings'}},
            getPlanSettings : {isArray:false, method:'GET', cache: PaidServiceCache, synchronous:true, params:{fields:'@fields', embed:'@embed', plan_id:'@plan_id', filters:'@filters', type:'@type'}}
        });

        var $xrequest = $resource('backyard/api/shqmw/v3/merchants/:merchant_id/services/:action?embed=:embed&filters=:filters&order_by=:order_by', {},{
            getStoreServices: {isArray:false, method:'GET', synchronous:true, cache: PaidServiceCache, params:{merchant_id:'@merchant_id', embed:'@embed'}},
            subscriptionActions:{isArray:false,method:'PUT',synchronous:true,cache:PaidServiceCache,params:{action:'pay',merchant_id:'@merchant_id'}},
            getStoreServiceHistory: {isArray:false,method:'GET',synchronous:true,cache:PaidServiceCache,params:{merchant_id:'@merchant_id',action:'history',filters:'@filters',order_by:'t.created_at desc'}},
            getPaidServiceCost: {isArray:false,method:'POST',synchronous:true,cache:PaidServiceCache,params:{merchant_id:'@merchant_id',action:'cost'}},
        });

        var $prequest = $resource('backyard/api/shqmw/v3/payment/modes', {}, {
            getPaymentModes: {isArray:false, method:'GET', synchronous:true, cache: PaidServiceCache, params: {}}
        });


        return {
            getGroups:getGroups,
            getAllConstraints: getAllConstraints,
            getGroupDetail:getGroupDetail,
            addGroup:addGroup,
            updateGroup:updateGroup,
            addPlan:addPlan,
            updatePlan:updatePlan,
            getPlanDetails:getPlanDetails,
            getAllServiceConstraints:getAllServiceConstraints,
            updateServiceSettings:updateServiceSettings,
            getStoreServices: getStoreServices,
            getPlanSettings: getPlanSettings,
            subscriptionActions:subscriptionActions,
            getStoreServiceHistory:getStoreServiceHistory,
            getPaidServiceCost:getPaidServiceCost,
            getPaymentModes: getPaymentModes,
            getPaidServices: getPaidServices
        };

        function getPaidServiceCost(params) {
            return $xrequest.getPaidServiceCost(params).$promise;
        }
        function getGroups() {
            var params = {};
            params.section = 'groups';
            return $request.getGroups(params).$promise;
        }

        function addGroup(params) {
            params.section = 'groups';
            return $request.addGroup(params).$promise;
        }
        function updateGroup(params) {
            params.section = 'groups';
            return $request.updateGroup(params).$promise;
        }

        function addPlan(params) {
            return $request.addPlan(params).$promise;
        }

        function updatePlan(params) {
            return $request.updatePlan(params).$promise;
        }
        function getPlanDetails(params) {
            return $request.getPlanDetails(params).$promise;
        }

        function getGroupDetail(params) {
            params.section = 'groups';
            params.fields = '*,paid_services.*,settings.*';
            params.embed = 'paid_services,settings';
            return $request.getGroups(params).$promise;
        }
        function getAllConstraints() {
            return $request.getAllConstraints({embed:'value_type'}).$promise;
        }

        function getStoreServices(params) {
            return $xrequest.getStoreServices(params).$promise;
        }

        function getStoreServiceHistory(params){
            params.embed ='payment_history,paid_service';
            return $xrequest.getStoreServiceHistory(params).$promise;
        }

        function updateServiceSettings(param) {
            return $request.updateServiceSettings(param).$promise;
        }
        function getAllServiceConstraints(params) {
            params.fields = '*,paid_service_setting_type.*,paid_services.*,settings.*';
            params.embed = 'paid_service_setting_type,paid_services,settings';
            return $request.getAllServiceConstraints(params).$promise;
        }
        function getPlanSettings(param){
            param.embed = 'paid_service_setting_type,paid_services,settings';
            param.field = '*,paid_service_setting_type.*,paid_services.*,settings.*';
            param.type = 'settings';
            return $request.getPlanSettings(param).$promise;
        }

        function subscriptionActions(params) {
            return $xrequest.subscriptionActions(params).$promise;
        }

        function getPaymentModes() {
            return $prequest.getPaymentModes({}).$promise;
        }

        function getPaidServices(params) {
            return $request.getPaidServices(params).$promise;
        }

    }]);


    productService.factory('PaidServiceCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('paidServiceCache')
    }]);

}();