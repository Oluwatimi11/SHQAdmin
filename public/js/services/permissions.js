/**
 * Created by akin.akindolani on 7/19/17.
 */

'use strict';
!function() {
    var Service = angular.module('ShqAdmin');

    Service.service('PermissionsService', ['$resource',function ($resource) {
        var $req = $resource('/backyard/api/shqmw/v3/:model/:id/:section', {}, {
            getPermissions: {isArray: false, method: 'GET', synchronous: true, params: {model: 'permissions'}},
            getRolePermissions: {isArray: false, method: 'GET', synchronous: true, params: {model: 'roles', id:'@id', section:'permissions'}},
            updateOfficerPermissions: {isArray: false, method: 'PUT', synchronous: true, params: {model: 'officers', id:'@id', section:'permissions'}}
        });

        return {
            getPermissions : getPermissions,
            getRolePermissions:getRolePermissions,
            updateOfficerPermissions:updateOfficerPermissions
        };

        function getPermissions(params) {
            if(params) {
                params.order_by = 'entity_id DESC';
                params.no_pages = '1';
            }
            return $req.getPermissions(params).$promise;
        }

        function getRolePermissions(params) {
            if(params) {
                params.no_pages = '1';
            }
            return $req.getRolePermissions(params).$promise;
        }

        function updateOfficerPermissions(params) {
            return $req.updateOfficerPermissions(params).$promise;
        }

    }]);
}();