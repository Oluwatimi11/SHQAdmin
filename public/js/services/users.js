/**
 * Created by akin.akindolani on 7/19/17.
 */

'use strict';
!function() {
    var Service = angular.module('ShqAdmin');

    Service.service('UserService', ['$resource',function ($resource) {
        var $req = $resource('/backyard/api/shqmw/v3/:model/:id/:sector', {}, {
            getOfficers: {isArray:false, method:'GET', synchronous:true, params:{model:'officers'}},
            createOfficer: {method:'POST', synchronous:true, params:{model:'officers'}},
            updateOfficer: {method:'PUT', synchronous:true, params:{model:'officers', id:'@id'}},
            assignRoleToOfficer: {method:'PUT', synchronous:true, params:{model:'roles', id:'@id', sector:'officers'}},
            assignOfficerToRoles: {method:'PUT', synchronous:true, params:{model:'officers', id:'@id', sector:'roles'}}
        });

        return {
            getOfficers : getOfficers,
            updateOfficer : updateOfficer,
            createOfficer: createOfficer,
            assignRoleToOfficer:assignRoleToOfficer,
            assignOfficerToRoles:assignOfficerToRoles
        };

        function getOfficers(params) {
            if(params) {
                params.order_by = 'id DESC';
            }
            return $req.getOfficers(params).$promise;
        }
        
        function createOfficer(params) {
            return $req.createOfficer(params).$promise;
        }
        
        function updateOfficer(params) {
            return $req.updateOfficer(params).$promise;
        }
        
        function assignRoleToOfficer(params) {
            return $req.assignRoleToOfficer(params).$promise;
        }

        function assignOfficerToRoles(params) {
            return $req.assignOfficerToRoles(params).$promise;
        }
    }]);
}();