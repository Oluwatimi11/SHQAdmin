/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var productService = angular.module('ShqAdmin');
    productService.service('ProductService', ['$resource' , 'ProductCache', function($resource, ProductCache) {
        var $req = $resource('/backyard/api/shqmw/v3/products/:action?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&order_by=:order_by&add_applicable_commission=1',{}, {
            getProducts : {isArray:false, method:'GET',synchronous:true, cache:ProductCache, params: {action:'@action', fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',order_by :'created_at desc'}},
            getDetail : {isArray:false, method:'GET',synchronous:true,params:{action:'@action',fields:'@fields',filters:'@filters',embed:'@embed',page:'@page'}},
            getStats : {isArray:false, method:'GET',params:{action:'stats'}}
        });
        
        var $req_extended = $resource('/backyard/api/shqmw/v3/products/:product_id/:action',{},{
            deleteItem : {isArray:false, method:'PUT',synchronous:true,params:{action:'@action',product_id:'@product_id'}},
            updateItem : {isArray:false, method:'PUT',synchronous:true,params:{action:'@action',product_id:'@product_id'}},
            createCommission: {isArray:false, method:'PUT', synchronous:false, params:{product_id:'commissions'}},
            removeCommission: {isArray:false, method:'POST', synchronous:false, params:{product_id:'commissions', action:'remove'}},
        });

        var $req_product_status = $resource('/backyard/api/shqmw/v3/products/status/bulk',{},{
            updateProductStatus : {method: 'PUT'}
        });

        var $bulk_req = $resource("/backyard/api/shqmw/v3/products/bulk/:action", {}, {
            bulkUpdate: {method: 'PUT'}
        });

        var $bulk_settings_req = $resource("/backyard/api/shqmw/v3/products/setting/bulk", {}, {
            bulkSettingsUpdate: {method: 'PUT', synchronous:true}
        });

        var $req_attributes = $resource("/backyard/api/shqmw/v3/attributes/options", {},{
            getOptions : {isArray:false, method:'GET',synchronous:true}
        });

        return {
            getProducts:getProducts,
            getDetail:getDetail,
            getStats:getStats,
            deleteItem:deleteItem,
            updateProduct:updateProduct,
            updateProductsStatus:updateProductsStatus,
            bulkUpdate:bulkUpdate,
            bulkSettingsUpdate:bulkSettingsUpdate,
            createCommission:createCommission,
            removeCommission:removeCommission,
            getAttributeOption:getAttributeOptions
        };
        
        function getProducts(param) {
            if(!('action' in param)) {
                param.action = '';
            }
            var additional_fields = "";
            if(typeof param.custom_fields != 'undefined') {
                additional_fields = angular.copy(param.custom_fields.join(','));
                additional_fields = "," +additional_fields;
            }
            var embedParams = param.embed ? param.embed+', main_image, merchant' : 'main_image, merchant'
            return $req.getProducts({
                action:param.action,
                fields:'*,main_image.*,merchant.shop_name, merchant.merchant_id,total_qty' + additional_fields,
                page:param.page,
                count:param.count,
                filters:JSON.stringify(param.filter),
                embed: embedParams
            }).$promise;
        }
        
        function removeCommission(param) {
           return $req_extended.removeCommission(param).$promise;
        }

        function createCommission(param) {
           return $req_extended.createCommission(param).$promise;
        }
        
        function getStats() {
            return $req.getStats().$promise;
        }
        
        function deleteItem(item) {
            var params = {};
            params.product_id = item.entity_id;
            params.updated_by = ShqAdmin.profile.first_name + " " + ShqAdmin.profile.last_name + "(" + ShqAdmin.profile.email+ ")",
            params.action = 'status';
            params.comment = 'N/A';
            params.reasons = 'N/A';
            params.status = 5; //Matching MW key for discard
            return $req_extended.deleteItem(params).$promise;
        }

        function getDetail(param) {
            var detail_param = {fields:'*,main_image.*,merchant.shop_name,total_qty', page:param.page, order_by:'', filter:JSON.stringify(param.filter), embed:'main_image, merchant'};
            detail_param.action = param.product_id;
            return $req.getDetail(detail_param).$promise;
        }

        function updateProduct(params) {
            return $req_extended.updateItem(params).$promise;
        }

        function updateProductsStatus(params) {
            return $req_product_status.updateProductStatus(params).$promise;
        }

        function bulkUpdate(param)
        {
            param.updated_by = ShqAdmin.profile.email;
            return $bulk_req.bulkUpdate(param).$promise;
        }

        function bulkSettingsUpdate(params) {
            return $bulk_settings_req.bulkSettingsUpdate(params).$promise;
        }

        function getAttributeOptions(param)
        {
            return $req_attributes.getOptions(param).$promise;
        }

    }]);

    productService.service('ProductSettingsService', ['$resource','ProductSettingsCache', function($resource,ProductSettingsCache){

        var $productSettings = $resource('/backyard/api/shqmw/v3/products/:product_id/:action',{}, {
            getProductSettings : {isArray:false , method:'GET', synchronous: true, cache:ProductSettingsCache, params: {product_id:'@product_id',action:'settings'}},
            updateProductSettings: {synchronous:true, method:'PUT' , cache:ProductSettingsCache, params:{product_id:'@product_id',action:'setting'}}
        });
        var $allSettings = $resource('/backyard/api/shqmw/v3/settings?filters=:filters',{},{
            getAllProductSettings :{isArray:false,synchronous:true, method:'GET', cache:ProductSettingsCache,params:{filters:'@filters'}},

        });
        return {
            getProductSettings: getProductSettings,
            getAllProductSettings: getAllProductSettings,
            updateProductSettings: updateProductSettings
        };
        function getProductSettings(params){
            return $productSettings.getProductSettings(params).$promise;
        }
        function getAllProductSettings(params) {
            return $allSettings.getAllProductSettings(params).$promise;
        }
        function updateProductSettings(params){
            return $productSettings.updateProductSettings(params).$promise;
        }

    }]);

    productService.factory('ProductCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('productCache')
    }]);

    productService.factory('ProductSettingsCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('productSettingsCache')
    }]);

}();