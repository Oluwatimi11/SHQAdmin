'use strict';
!function() {
    var importProductService = angular.module('ShqAdmin');
    importProductService.service('ImportProductService', ['$resource' , 'ImportProductCache', function($resource, ImportProductCache) {

        var $bulk_upload_req = $resource('/backyard/api/shqmw/v3/products/import',{},{
            doBulkUpdate : {method: 'POST'}
        });
        return {
            doBulkUpdate:doBulkUpdate,
            getCompulsoryFields: getCompulsoryFields
        };

        function doBulkUpdate(param)
        {
            param.updated_by = ShqAdmin.profile.email;
            return $bulk_upload_req.doBulkUpdate(param).$promise;
        }
        function getCompulsoryFields()
        {
            return [
                'supplier_sku', 'name', 'image_1', 'fulfilment_type', 'brand', 'condition', 'description',
                'short_description', 'weight', 'cost_price', 'special_price', 'vat', 'qty', 'category_id'
            ];
        }
    }]);


    importProductService.factory('ImportProductCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('importProductCache');
    }]);

}();