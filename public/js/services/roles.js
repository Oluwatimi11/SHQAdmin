/**
 * Created by akin.akindolani on 7/19/17.
 */

'use strict';
!function() {
    var Service = angular.module('ShqAdmin');

    Service.service('RolesService', ['$resource',function ($resource) {
        var $req = $resource('/backyard/api/shqmw/v3/:model/:entity_id/:section', {}, {
            getRoles: {isArray:false, method:'GET', synchronous:true, params:{model:'roles'}},
            createRoles: {method:'POST', synchronous:true, params:{model:'roles'}},
            updateRoles: {method:'PUT', synchronous:true, params:{model:'roles', entity_id:'@entity_id', section:'permissions'}}
        });

        return {
            getRoles : getRoles,
            updateRoles : updateRoles,
            createRoles: createRoles
        };

        function getRoles(params) {
            if(params) {
                params.order_by = 'entity_id DESC';
            }
            return $req.getRoles(params).$promise;
        }
        
        function createRoles(params) {
            return $req.createRoles(params).$promise;
        }
        
        function updateRoles(params) {
            return $req.updateRoles(params).$promise;
        }
    }]);
}();