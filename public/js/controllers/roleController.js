/**
 * Created by akin.akindolani on 7/19/17.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('roleController', ['$scope', '$timeout', 'RolesService','UtilsService','Definitions', 'PermissionsService','$routeParams', '$location','UserService',
        function ($scope, $timeout, RolesService, UtilsService, Definitions, PermissionsService, $routeParams, $location, UserService) {
            var vm  = this;
            vm.roles = [];
            vm.selectedRole = {entity_id:null};
            vm.selectedRole.entity_id = typeof $routeParams.service_id != 'undefined' ? $routeParams.service_id : null;
            vm.section = typeof $routeParams.section != 'undefined' ? $routeParams.section : null;
            vm.permissions = [];
            vm.officers = [];
            vm.selectedRolePermissionIDs = [];
            vm.selectedOfficers = [];
            vm.error = '';
            vm.param_filter = {
                count: 20
            };
            var filters = JSON.stringify([{field:'roles.entity_id', value: vm.selectedRole.entity_id}]);
            vm.onRoleChange = onRoleChange;
            vm.pagination = {
                paging:0,
                count:0,
                total_count:0
            };

            vm.changePageSize = function (value) {
                if(vm.selectedRole.entity_id == null) { return;}
                vm.param_filter.count = value;
                vm.param_filter.filters = filters;
                vm.officers = [];
                loadOfficers(vm.param_filter);
            };

            vm.nextPage = function(page) {
                if(vm.selectedRole.entity_id == null) { return;}
                vm.param_filter.page = page;
                vm.param_filter.filters = filters;
                vm.officers = [];
                loadOfficers(vm.param_filter);
            };

            $timeout(function () {
                if(vm.selectedRole.entity_id == null) {
                    UtilsService.Alert().show("Select a role from the drop down to see the permissions attached to it.", {type:'info', autoClose:true, timeout:5000});
                    loadRoles({embed:'*,roles.*'});

                }else {

                    if(vm.section == null) {
                        loadRoles({}, function () {
                            loadPermissionsBySelectedID(vm.selectedRole.entity_id);
                        });
                    }else {
                        loadRoles({}, function () {
                            loadOfficers({filters:filters, embed:'*,roles.*'});
                        });
                    }
                }

            }, 10);


            vm.openCreateRoleModal = openCreateRoleModal;
            vm.updatePermissions = updatePermissions;
            vm.assignRoleToOfficer = assignRoleToOfficer;

            $scope.$watch(function () {
                return vm.permissions;
            }, function (newVal, oldVal) {
                vm.selectedRolePermissionIDs = [];
                for(var i = 0; i < vm.permissions.length; i++) {
                    if(vm.permissions[i].isSelected == '1') {
                        vm.selectedRolePermissionIDs.push(vm.permissions[i].entity_id);
                    }
                }
            }, true);
            
            function assignRoleToOfficer() {
                if(vm.selectedOfficers.length == 0) { return;}
                UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                    {title:"Confirmation",showDefaultButtons:true, buttons:[
                        {
                            label:'Proceed',
                            name:'proceed',
                            onClick:function (params) {
                                //permissions
                                UserService.assignRoleToOfficer({id:vm.selectedRole.entity_id, action:'add', list:vm.selectedOfficers}).then(function (response) {
                                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                        UtilsService.Modal().close();
                                        UtilsService.Alert().show("Officers role updated successfully.", {type:'success', autoClose:true, timeout:3000});
                                    }else {
                                        vm.error = response.message;
                                    }
                                }, function () {
                                    vm.error = Definitions.Errors.NetworkError;
                                });
                            }
                        }
                    ]});
            }
            
            function updatePermissions() {
                UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                    {title:"Confirmation",showDefaultButtons:true, buttons:[
                        {
                            label:'Proceed',
                            name:'proceed',
                            onClick:function (params) {
                                //permissions
                                RolesService.updateRoles({permissions:vm.selectedRolePermissionIDs, entity_id:vm.selectedRole.entity_id}).then(function (response) {
                                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                        UtilsService.Modal().close();
                                        UtilsService.Alert().show("Role permissions updated successfully.", {type:'success', autoClose:true, timeout:3000});
                                    }else {
                                        vm.error = response.message;
                                    }
                                }, function () {
                                    vm.error = Definitions.Errors.NetworkError;
                                });
                            }
                        }
                    ]});
            }


            function openCreateRoleModal() {
                UtilsService.Modal().show('views/modal-templates/new_role.html', {
                    title:'Create New Role',
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons: [
                        {
                            label:'Create Role',
                            name:'role_creation',
                            onClick:function (params) {
                                if(typeof params.mscope.role.name != 'undefined' && params.mscope.role.name.toString().trim().length > 0) {
                                    var label = params.mscope.role.name.toString().split(' ').join('_').toLowerCase();
                                    RolesService.createRoles({label:params.mscope.role.name, name:label}).then(function (response) {
                                        if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                            UtilsService.Modal().close();
                                            UtilsService.Alert().show("New Role created successfully... Refreshing. Please wait...", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                                                loadRoles({});
                                            }});
                                        }else {
                                            vm.error = response.message;
                                        }
                                    }, function () {
                                        vm.error = Definitions.Errors.NetworkError;
                                    });
                                }else {
                                    vm.error = "Empty field not allowed. Please fill the name of the role correctly";
                                }
                            }
                        }
                    ]
                }, []);
            }

            function loadRoles(params, callback) {
                vm.roles = [];
                RolesService.getRoles(params).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {

                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.roles.push(response.data.list[i]);
                            }
                        }
                        if(typeof callback != 'undefined') {
                            callback();
                        }
                    }else {
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                });
            }
            
            function loadRolePermissions(role_id, callback) {
                vm.selectedRolePermissionIDs = [];

                PermissionsService.getRolePermissions({id:role_id}).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        for(var j = 0; j < response.data.list.length; j++) {
                            vm.selectedRolePermissionIDs.push(response.data.list[j].entity_id);
                        }
                    }
                    if(typeof callback == 'function') {
                        callback();
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                });
            }

            function loadPermissions(params, callback) {
                vm.permissions = [];
                var filters = [];
                if(!('filters' in params)) {
                    params.filters = [];
                }
                params.filters.push({field:'status', value:1});
                params.filters = JSON.stringify(params.filters);

                PermissionsService.getPermissions(params).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                response.data.list[i].isSelected = vm.selectedRolePermissionIDs.indexOf(response.data.list[i].entity_id) > -1 ? '1' : '0';
                                vm.permissions.push(response.data.list[i]);
                            }
                        }
                        if(typeof callback == 'function') {
                            callback();
                        }
                    }else {
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                });
            }

            function loadOfficers(params) {
                vm.officers = [];
                params.no_pages = 1;
                UserService.getOfficers(params).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.officers.push(response.data.list[i]);
                            }
                        }
                    }else {
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                });
            }
            
            function onRoleChange(role) {
                if(vm.selectedRole) {
                    $location.path('/management/roles/' + vm.selectedRole.entity_id);
                }
            }

            function loadPermissionsBySelectedID(role_id) {
                loadRolePermissions(role_id, function () {
                    loadPermissions({});
                });
            }
    }]);
}();