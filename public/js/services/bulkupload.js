/**
 * Created by charles on 7/31/17.
 */
'use strict';
!function() {
    var bulkService = angular.module('ShqAdmin');
    bulkService.service('BulkService', ['$resource' , 'BulkCache', function($resource, BulkCache) {
        var $req = $resource('/backyard/api/shqmw/v3/bulk/index',{}, {
            getBulkUploadConfigs : {isArray:false, method:'GET',params:{}}
        });
        var $bulk_upload_req = $resource('/backyard/api/shqmw/v3/bulk/update',{},{
            doBulkUpdate : {method: 'PUT'}
        });
        return {
            getBulkUploadConfigs:getBulkUploadConfigs,
            doBulkUpdate:doBulkUpdate
        };

        function getBulkUploadConfigs() {
            return $req.getBulkUploadConfigs().$promise;
        }
        function doBulkUpdate(param)
        {
            param.updated_by = ShqAdmin.profile.email;
            return $bulk_upload_req.doBulkUpdate(param).$promise;
        }
    }]);


    bulkService.factory('BulkCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('bulkCache')
    }]);

}();