/**
 * Created by martins.olajide on 7/27/2017.
 */
'use strict';

!function() {
    var promoService = angular.module('ShqAdmin');
    promoService.service('PromoService', ['$resource' , 'PromoCache', function($resource, PromoCache) {
        var req  = $resource('/backyard/api/shqmw/v3/promo/:promo_id',{},{
            createPromo : {method:'POST', isArray:false, synchronous:true, params:{}},
            getAPromo : {method:'GET', isArray:false, synchronous:true, params:{promo_id:'@entity_id'}},
            updatePromoById : {method:'PUT', isArray:false, synchronous:true,params:{promo_id:'@entity_id'}},
            getAllPromos : {method:'GET', isArray:false, synchronous:true, cache:PromoCache, params: {page:'@page',count:'@count', order_by :'created_at desc'}}
        });

        var req_list_merchants = $resource('/backyard/api/shqmw/v3/promo/merchants',{},{
            listMerchants : {method:'PUT', isArray:false, synchronous:true, params:{}},
            getActivePromoMerchants : {method:'GET', isArray:false, synchronous:true, params:{}}
        });

        var req_promoListing = $resource('/backyard/api/shqmw/v3/promo/:promo_id/listing?page=:page&count=:count',{},{
            getPromoProducts : {method:'GET', isArray:false, synchronous:true, params:{page:'@page', count:'@count', promo_id:'@entity_id',embed:'merchant',fields:'*,discount,merchant.shop_name'}}
        });

        var req_products = $resource('/backyard/api/shqmw/v3/promo/:promo_id/listing/:action/:suffix',{},{
            updatePromoProducts : {method:'PUT', isArray:false, synchronous:true, params:{promo_id:'@promo_id'}},
            updateReviewedPromoProducts : {method:'PUT', isArray:false, synchronous:true, params:{promo_id:'@promo_id',action:'review'}},
            deletePromoProducts : {method:'PUT', isArray:false, synchronous:true, params:{promo_id:'@promo_id',action:'remove'}},
            resetPromoProducts : {method:'PUT', isArray:false, synchronous:true, params:{promo_id:'@promo_id',action:'review', suffix:'reset'}},
            unlistPromoProducts : {method:'PUT', isArray:false, synchronous:true, params:{promo_id:'@promo_id',action:'status'}}
        });

        return {
            createPromo:createPromo,
            getAPromo: getAPromo,
            deletePromoProducts:deletePromoProducts,
            resetPromoProducts:resetPromoProducts,
            getAllPromos:getAllPromos,
            listMerchants:listMerchants,
            updatePromoProducts:updatePromoProducts,
            updateReviewedPromoProducts: updateReviewedPromoProducts,
            updatePromoById:updatePromoById,
            getPromoProducts:getPromoProducts,
            getActivePromoMerchants:getActivePromoMerchants,
            unlistPromoProducts:unlistPromoProducts
        };


        function createPromo(params) {
            return req.createPromo(params).$promise;
        }

        function getAllPromos(param) {
            return req.getAllPromos(param).$promise;
        }

        function listMerchants(params) {
            return req_list_merchants.listMerchants(params).$promise;
        }
        function updatePromoById(params){
            return req.updatePromoById(params).$promise;
        }
        function getPromoProducts(params) {
            return req_promoListing.getPromoProducts(params).$promise;
        }

        function updatePromoProducts(params) {
            return req_products.updatePromoProducts(params).$promise;
        }

        function updateReviewedPromoProducts(params) {
            return req_products.updateReviewedPromoProducts(params).$promise;
        }
        function getActivePromoMerchants(params) {
            return req_list_merchants.getActivePromoMerchants(params).$promise;
        }
        function getAPromo(params) {
            return req.getAPromo(params).$promise;
        }
        function deletePromoProducts(params) {
            return req_products.deletePromoProducts(params).$promise;
        }
        function resetPromoProducts(params) {
            return req_products.resetPromoProducts(params).$promise;
        }

        function unlistPromoProducts(params) {
            return req_products.unlistPromoProducts(params).$promise;
        }

    }]);


    promoService.factory('PromoCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('promoCache');
    }]);
}();