/**
 * Created by akin.akindolani on 7/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('PaidServiceController', ['$scope','$timeout','$routeParams','PaidService','SharedData','UtilsService','Definitions','$window', function($scope, $timeout, $routeParams, PaidService, SharedData, UtilsService, Definitions, $window) {
        var vm = this;
        vm.groups = [];
        vm.allSettings = [];
        vm.selectedService = {};
        vm.selectedServiceIDs = [];
        vm.FIELDTYPES = Definitions.FIELDTYPES;
        vm.selectedServiceSettings = {};
        vm.selectedServicePaidServices = {};
        vm.new_group = {};
        vm.new_plan = {};
        vm.selected_group = {};
        vm.error = '';
        vm.selected_id = typeof $routeParams.service_id == 'undefined' ? null : $routeParams.service_id;
        vm.selected_paid_service_id = '';
        vm.modes = {
            edit:'Edit',
            create:'Create'
        };

        vm.groupSelectionChange = getGroupServices;
        vm.groupActions = groupActions;
        vm.planActions = planActions;
        vm.groupSelectionChange = getServicesByServiceGroupID;
        vm.addServiceConstraint = addServiceConstraint;
        vm.saveChanges = saveChanges;
        vm.refresh = function () {
            $window.location.reload();
        };

        $timeout(function () {


            PaidService.getAllConstraints().then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS && response.data.list.length > 0) {
                    vm.allSettings = {};
                    for(var t in response.data.list) {
                        vm.allSettings[response.data.list[t].id] = response.data.list[t];
                    }

                    getGroups(function () {
                        getGroupServices(vm.selected_id);
                    });
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            });
        });

        function addServiceConstraint() {

            UtilsService.Modal().show('views/modal-templates/add_service_constraint_modal.html',
                {title:"Add Service Constraint",showDefaultButtons:false,
                    mscope:vm,
                    buttons:[{
                        label:'Cancel', class:'btn-default',name:'cancel-modal', onClick:function(param) {
                            UtilsService.Modal().close();
                        }
                    }
                    ,{label:'Add Service', class:'btn-primary',name:'save-changes', onClick:function(param) {
                        vm.selectedServiceIDs.push(param.selected_paid_service_id);
                        UtilsService.Modal().close();
                            var item = {
                                paid_service_group_id:vm.selected_id,
                                paid_service_id:vm.selected_paid_service_id,
                                paid_service_setting_type_id:param.selected_paid_service_id,
                                type_name:param.type_name,
                                is_active: 1
                            };
                            if(param.type_name == vm.FIELDTYPES.FLAG || param.type_name == vm.FIELDTYPES.NUMBER) {
                                if(param.value) {
                                    item.value = parseInt(param.value);
                                }else {
                                    item.value = 0;
                                }
                            }else if(param.type_name == vm.FIELDTYPES.RANGE) {
                                item.mValMin = typeof param.minValue == 'undefined' ? null : param.minValue;
                                item.mValMax = typeof param.maxValue == 'undefined' ? null : param.maxValue;
                            }
                        vm.selectedServiceSettings.push(item);

                    }}
                ]});
        }

        function saveChanges() {
            var payload = [];
            var rangeValue = null;
            for(var d in vm.selectedServiceSettings) {
                if(vm.selectedServiceSettings[d].type_name == vm.FIELDTYPES.RANGE){
                    rangeValue = JSON.stringify([vm.selectedServiceSettings[d].mValMin,vm.selectedServiceSettings[d].mValMax ]);
                }else if(vm.selectedServiceSettings[d].type_name == vm.FIELDTYPES.FLAG) {
                    rangeValue = parseInt(vm.selectedServiceSettings[d].value);
                }else {
                    if(vm.selectedServiceSettings[d].value) {
                        rangeValue = vm.selectedServiceSettings[d].value;
                    } else{
                        rangeValue = 0;
                    }
                }
                payload.push({
                    type_id:vm.selectedServiceSettings[d].paid_service_setting_type_id,
                    value:rangeValue
                })
            }

            if(payload.length > 0) {
                PaidService.updateServiceSettings({data: payload, section: vm.selected_paid_service_id}).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        if(response.data.good.length == payload.length) {
                            UtilsService.Alert().show("Features added to the service successfully.", {type:'success', autoClose:true, timeout:3000});
                        }else {
                            UtilsService.Alert().show("Features added successfully. But " +response.data.bad.length+ " features failed", {type:'success', autoClose:true, timeout:3000});
                        }
                    }else {
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                })
            }

        }


        function getGroups(cb) {
            PaidService.getGroups().then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.groups = response.data.list;
                    if(vm.selected_id == null && vm.groups.length > 0) {
                        vm.selected_id = vm.groups[0].id;
                    }
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000}); 
                }
                if(typeof cb == 'function') {
                    cb.apply(vm);
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
            });
        }

        function validateInput(object,limit) {
            var values = Object.values(object);
            return values.indexOf("") == -1 && values.indexOf('null') == -1 && values.length >= limit;
        }

        function updateGroup(group_id) {
            PaidService.updateGroup(
                {
                    name: vm.new_group.name,
                    description: vm.new_group.description,
                    is_visible: (vm.new_group.is_visible != 'undefined') ? vm.new_group.is_visible : 0,
                    status:(vm.new_group.status != 'undefined') ? vm.new_group.status :0,
                    service_id: group_id
                }).then(function (response) {
                    if (response.status == Definitions.NetworkStatus.SUCCESS) {
                        $window.location.reload();
                    } else {
                        UtilsService.Alert().show(response.message, {
                            type: 'danger',
                            autoClose: true,
                            timeout: 3000
                        });
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            )
        }

        function groupActions(mode,group_id) {
            if(mode == vm.modes.edit){
                vm.new_group = vm.groups.filter(function (object) {
                    return object.id == group_id;
                })[0];
            }
            UtilsService.Modal().show('views/modal-templates/add_new_group.html', {
                    title: mode + ' Paid service group',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: mode,
                        name: 'proceed',
                        onClick: function (param) {
                            UtilsService.Modal().close();
                            if(validateInput(vm.new_group,2)){
                                if(mode == vm.modes.create){

                                    PaidService.addGroup({
                                        name: vm.new_group.name,
                                        description: vm.new_group.description,
                                        is_visible: (vm.new_group.is_visible != 'undefined') ? vm.new_group.is_visible : 0,
                                        status:(vm.new_group.status != 'undefined') ? vm.new_group.status :0
                                    }).then(function (response) {
                                        if (response.status == Definitions.NetworkStatus.SUCCESS) {
                                            $window.location.reload();
                                        } else {
                                            UtilsService.Alert().show(response.message, {
                                                type: 'danger',
                                                autoClose: true,
                                                timeout: 3000
                                            });
                                        }
                                    }, function () {
                                        UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                            type: 'danger',
                                            autoClose: true,
                                            timeout: 3000
                                        });
                                    });
                                }else{
                                    UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html', {
                                        title: 'Confirmation',
                                        showDefaultButtons: true,
                                        mscope: vm,
                                        buttons: [{
                                            label: 'Continue',
                                            name: 'proceed',
                                            onClick: function (param) {
                                                UtilsService.Modal().close();
                                                updateGroup(group_id);
                                            }
                                        }]
                                    });

                                }
                            }
                            else{
                                vm.error = Definitions.FORMERROR.INCOMPLETE_FIELDS;
                            }
                        }
                    }]
                });
        }

        function getGroupServices(group_id) {
            PaidService.getGroupDetail({identifier: group_id}).then(function (response) {
                vm.selectedServiceIDs = [];
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.selectedService = response.data;
                    vm.selectedServicePaidServices = typeof response.data.paid_services != 'undefined' ? response.data.paid_services : [];
                    for(var i = 0; i < response.data.settings.length; i++) {
                        var  setting = vm.allSettings[response.data.settings[i].paid_service_setting_type_id];
                        vm.selectedServiceIDs.push(response.data.settings[i].paid_service_setting_type_id);
                        if(setting.value_type.name == Definitions.FIELDTYPES.RANGE) {
                            try{
                                var mVal = JSON.parse(response.data.settings[i].value);
                                response.data.settings[i].mValMin = mVal[0];
                                response.data.settings[i].mValMax = mVal[1];
                            }catch (e) {
                                response.data.settings[i].mValMin = response.data.settings[i].value;
                                response.data.settings[i].mValMax = response.data.settings[i].value;
                            }
                        }
                    }
                    vm.selectedServiceSettings = response.data.settings;

                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }

        function getServicesByServiceGroupID (item, source) {

                if(item == '') {
                    //fetch by the selected group
                    getGroupServices(vm.selected_id);
                }else {
                    //fetch by the selected service group ID
                    if(source == 'page') {
                        PaidService.getAllServiceConstraints({section: item}).then(function (response) {
                            if (response.status == Definitions.NetworkStatus.SUCCESS) {
                                for (var i = 0; i < response.data.list.length; i++) {
                                    var setting = vm.allSettings[response.data.list[i].paid_service_setting_type_id];
                                    response.data.list[i].type_name = setting.value_type.name;
                                    if (setting.value_type.name == Definitions.FIELDTYPES.RANGE) {
                                        try {
                                            var mVal = JSON.parse(response.data.list[i].value);
                                            response.data.list[i].mValMin = mVal[0];
                                            response.data.list[i].mValMax = mVal[1];
                                        } catch (e) {
                                            response.data.list[i].mValMin = response.data.list[i].value;
                                            response.data.list[i].mValMax = response.data.list[i].value;
                                        }
                                    }
                                }
                                vm.selectedServiceSettings = response.data.list;
                            }
                        }, function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 3000
                            });
                        });
                    }
            }

        };

        function updatePlan() {
            vm.new_plan.group_id = vm.selected_id;
            PaidService.updatePlan(
                {
                    name: vm.new_plan.name,
                    description: vm.new_plan.description,
                    duration: vm.new_plan.duration,
                    is_default: (typeof vm.new_plan.is_default != 'undefined') ? vm.new_plan.is_default : 0,
                    is_trial:(typeof vm.new_plan.is_trial != 'undefined') ? vm.new_plan.is_trial : 0 ,
                    is_visible:( typeof vm.new_plan.is_visible != 'undefined') ? vm.new_plan.is_visible: 0,
                    amount: vm.new_plan.amount,
                    group_id: vm.new_plan.group_id,
                    plan_id: vm.selected_paid_service_id
                }).then(function (response) {
                    if (response.status == Definitions.NetworkStatus.SUCCESS) {
                        $window.location.reload();
                    } else {
                        UtilsService.Alert().show(response.message, {
                            type: 'danger',
                            autoClose: true,
                            timeout: 3000
                        });
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            )
        }

        function planActions(mode) {
            console.log(mode);
            console.log(vm.selected_paid_service_id);
            if(mode == vm.modes.edit){
                PaidService.getPlanDetails({plan_id:vm.selected_paid_service_id}).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS){
                        vm.new_plan = response.data;
                    }

                });
            }
            vm.new_plan.group_id = vm.selected_id;
                UtilsService.Modal().show('views/modal-templates/add_paid_service_plan.html', {
                    title: mode +' Service',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: mode,
                        name: 'proceed',
                        onClick: function (param) {
                            UtilsService.Modal().close();
                            if(validateInput(vm.new_plan,5)){
                                if(mode == vm.modes.create){

                                    PaidService.addPlan({
                                        name: vm.new_plan.name,
                                        description: vm.new_plan.description,
                                        duration: vm.new_plan.duration,
                                        is_default: (typeof vm.new_plan.is_default != 'undefined') ? vm.new_plan.is_default : 0,
                                        is_trial:(typeof vm.new_plan.is_trial != 'undefined') ? vm.new_plan.is_trial : 0 ,
                                        is_visible:( typeof vm.new_plan.is_visible != 'undefined') ? vm.new_plan.is_visible : 0,
                                        amount: vm.new_plan.amount,
                                        group_id: vm.new_plan.group_id
                                    })
                                        .then(function (response) {
                                            if (response.status == Definitions.NetworkStatus.SUCCESS) {
                                                $window.location.reload();
                                            } else {
                                                UtilsService.Alert().show(response.message, {
                                                    type: 'danger',
                                                    autoClose: true,
                                                    timeout: 3000
                                                });
                                            }
                                        }, function () {
                                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                                type: 'danger',
                                                autoClose: true,
                                                timeout: 3000
                                            });
                                        });
                                }else{
                                    UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html', {
                                        title: 'Confirmation',
                                        showDefaultButtons: true,
                                        mscope: vm,
                                        buttons: [{
                                            label: 'Continue',
                                            name: 'proceed',
                                            onClick: function (param) {
                                                UtilsService.Modal().close();
                                                updatePlan()
                                            }
                                        }]
                                    });

                                }
                        }
                        else{
                              vm.error = Definitions.FORMERROR.INCOMPLETE_FIELDS;
                            }
                        }
                    }]
                });
        }
    }]);

}();