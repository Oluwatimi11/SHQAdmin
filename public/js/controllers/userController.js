/**
 * Created by akin.akindolani on 7/19/17.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('userController', ['$scope', '$timeout', 'UserService','UtilsService','Definitions','RolesService','PermissionsService','$window',
        function ($scope, $timeout, UserService, UtilsService, Definitions, RolesService, PermissionsService, $window) {
            var rolesCount = 50;
            var vm  = this;
                vm.officers = [];
                vm.permissions = [];
            vm.officerPermission = [];
            vm.officerActivePermission = [];
            vm.officerPermissionIDs = [];
            vm.officerActivePermissionIDs = [];
            vm.officerRoles = [];
            vm.officerRolesIDs = [];
            vm.roles = [];
            vm.error = '';
            vm.suggestiveFilterKeys = ['email', 'first_name', 'last_name', 'is_active'];
                vm.param_filter = {
                    count: 20
                };
                vm.pagination = {
                    paging:0,
                    count:0,
                    total_count:0
                };
            vm.handleFilterClick = handleFilterClick;
            vm.onFilterClick = handleFilterClick;
            vm.openRoles = openRoles;
            vm.openPermissions = openPermissions;
            $timeout(function () {
                loadOfficers({});
            },1);


            vm.changePageSize = function (value) {
                vm.param_filter.count = value;
                vm.officers = [];
                loadOfficers(vm.param_filter);
            };

            vm.nextPage = function(page) {
                vm.param_filter.page = page;
                vm.officers = [];
                loadOfficers(vm.param_filter);
            };
            

            vm.openNewOfficeModal = function (action , officer) {
                var action_str = action == 'edit' ? ' - Edit ' + officer.first_name : ' - Create';
                vm.officer = typeof officer == 'undefined' ? {} : officer;
                UtilsService.Modal().show('views/modal-templates/new_officer.html', {
                    title:"Officer" + action_str,
                    showDefaultButtons:true,
                    mscope:vm,
                    buttons:[{
                        label:'Submit',
                        name:'submit',
                        onClick:function (param) {
                            if(typeof param.mscope.officer != 'undefined' &&
                              param.mscope.officer.email && param.mscope.officer.email.trim().length > 0 &&
                              param.mscope.officer.last_name && param.mscope.officer.last_name.trim().length > 0 &&
                              param.mscope.officer.first_name && param.mscope.officer.first_name.trim().length > 0
                            ) {
                                if(typeof param.mscope.officer.is_active == 'undefined') {
                                    param.mscope.officer.is_active = '0';
                                }

                                if(action == 'edit') {
                                    UserService.updateOfficer(param.mscope.officer).then(function (response) {
                                        if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                            UtilsService.Modal().close();
                                            UtilsService.Alert().show("Officer updated successfully.", {type:'success', autoClose:true, timeout:3000});
                                        }else { 
                                            vm.error = response.message;
                                        }

                                    }, function () {
                                        vm.error = Definitions.Errors.NetworkError;
                                    });
                                }else {
                                    UserService.createOfficer(param.mscope.officer).then(function (response) {
                                        if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                            UtilsService.Modal().close();
                                            UtilsService.Alert().show("Officer added successfully... Refreshing. Please wait...", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                                                loadOfficers({});
                                            }});
                                        }else {
                                            vm.error = response.message;
                                        }

                                    }, function () {
                                        vm.error = Definitions.Errors.NetworkError;
                                    });
                                }


                            }else {
                                vm.error = "Please fill all the fields";
                            }



                        }
                    }]
                }, []);
            };

            function openRoles(officer) {
                loadOfficers({id:officer.id,embed:'roles', fields:"*,roles.*"}, function () {
                    loadRoles({count: rolesCount}, function () {
                        UtilsService.Modal().show('views/modal-templates/roles_list.html', {
                            title:"Assign Roles to " + officer.first_name + " " + officer.last_name ,
                            showDefaultButtons:true,
                            mscope:vm,
                            buttons:[{
                                label:'Save Changes',
                                name:'save_changes',
                                onClick:function (param) {
                                    var selectedRoles = [];
                                    for(var j = 0; j < vm.roles.length; j++) {
                                        if(vm.roles[j].isSelected == '1') {
                                            selectedRoles.push(vm.roles[j].entity_id);
                                        }
                                    }
                                    if(selectedRoles.length > 0) {
                                        UserService.assignOfficerToRoles({roles:selectedRoles, id:officer.id}).then(function (response) {
                                            if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                                UtilsService.Modal().close();
                                                UtilsService.Alert().show("Officer roles updated successfully.", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                                                    $window.location.reload();
                                                }});
                                            }else {
                                                vm.error =  response.message;
                                            }
                                        }, function () {
                                            vm.error = Definitions.Errors.NetworkError;
                                        });
                                    }else {
                                        //Error No role selected.
                                        vm.error = "Please select one or more roles to assign to this officer.";
                                    }
                                    
                                }
                            }]
                        }, []);
                    });
                });
                
            }

            function openPermissions(officer) {
                loadOfficers({id:officer.id,embed:'active_permissions', fields:"*,active_permissions.*"}, function () {
                    loadPermissions({}, function () {
                        UtilsService.Modal().show('views/modal-templates/permissions_list.html', {
                            title:"Assign Permissions to " + officer.first_name + " " + officer.last_name ,
                            showDefaultButtons:true,
                            mscope:vm,
                            buttons:[{
                                label:'Save Changes',
                                name:'save_changes',
                                onClick:function (param) {
                                    var selectedPermissions = {};
                                    for(var j = 0; j < vm.permissions.length; j++) {
                                        if(vm.permissions[j].isSelected) {

                                            if(vm.permissions[j].isSelected == 1) {
                                                selectedPermissions[vm.permissions[j].entity_id] = {type_id:1};
                                            }else if(vm.permissions[j].isSelected == 0 && vm.officerActivePermissionIDs.indexOf(vm.permissions[j].entity_id) >= 0) {
                                                selectedPermissions[vm.permissions[j].entity_id] = {type_id:2};
                                            }
                                        }
                                    }

                                    PermissionsService.updateOfficerPermissions({permissions:selectedPermissions, id:officer.id}).then(function (response) {
                                        if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                            UtilsService.Modal().close();
                                            UtilsService.Alert().show("Officer permissions updated successfully. Refreshing... Please wait.", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                                                $window.location.reload();
                                            }});
                                        }else {
                                            vm.error =  response.message;
                                        }
                                    }, function () {
                                        vm.error = Definitions.Errors.NetworkError;
                                    });

                                }
                            }]
                        }, []);
                    });
                });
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

                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.permissions.push(response.data.list[i]);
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

            function loadOfficers(params, callback) {

                UserService.getOfficers(params).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        if(response.data.list && response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.officers.push(response.data.list[i]);
                            }
                        }
                        if(typeof params.id != 'undefined') {
                            //Permissions
                            if(typeof response.data.permissions != 'undefined' && response.data.permissions != null) {
                                vm.officerPermission = response.data.permissions;
                                for(var x = 0; x < response.data.permissions.length; x++) {
                                    vm.officerPermissionIDs.push(response.data.permissions[x].entity_id);
                                }
                            }

                            //Active permissions
                            if(typeof response.data.active_permissions != 'undefined' && response.data.active_permissions != null) {
                                vm.officerActivePermission = response.data.active_permissions;
                                for(var x = 0; x < response.data.active_permissions.length; x++) {
                                    vm.officerActivePermissionIDs.push(response.data.active_permissions[x].entity_id);
                                }
                            }

                            //Roles
                            if(typeof response.data.roles != 'undefined' && response.data.roles != null) {
                                vm.officerRoles = response.data.roles;
                                for(x = 0; x < response.data.roles.length; x++) {
                                    vm.officerRolesIDs.push(response.data.roles[x].entity_id);
                                }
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

            function handleFilterClick(data, isPartial)  {
                var _filters = [];
                for(var d in data) {
                    if(vm.suggestiveFilterKeys.indexOf(d) < 0) { continue; }
                    if(d == 'is_active') {
                        var statuses = [];
                        for(var st in data[d]) {
                            if(data[d].hasOwnProperty(st) && data[d][st]) {
                                statuses.push(st);
                            }
                        }
                        _filters.push({
                            field: 'is_active',
                            value : statuses
                        });
                    }else {
                        _filters.push({
                            field:d,
                            value:data[d],
                            partial_match:isPartial
                        });
                    }
                    
                }
                vm.param_filter.filters = JSON.stringify(_filters);
                vm.officers = [];
                loadOfficers(vm.param_filter);
            }
    }]);
}();