/**
 * Created by itunu.babalola on 5/8/17.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('settingController', ['$scope','$timeout','$routeParams','SettingsService','SharedData','UtilsService','Definitions','$window', function($scope, $timeout, $routeParams, SettingsService, SharedData, UtilsService, Definitions, $window) {
        var vm = this;
        vm.vacationSettings = [];
        vm.suspensionSetttings = [];
        vm.productSettings = [];

        vm.notificationSettings = [];

        vm.customerSettings = [];

        $timeout(function () {
            getAllSettings();
        });

        vm.updateSettings = updateSettings;
        vm.fieldTypeValues = Definitions.FIELDTYPESVALUES;



        function getAllSettings() {
            UtilsService.loader().show();
            SettingsService.getSettings().then(function (response) {
                UtilsService.loader().hide();
                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                        vm.system_settings = response.data.system_settings_type;
                        vm.suspensionSetttings =response.data.systemsettings[0].SUSPENSION;
                        vm.vacationSettings = response.data.systemsettings[0].VACATION;
                        vm.notificationSettings = response.data.systemsettings[0].NOTIFICATION;
                        vm.productSettings = response.data.systemsettings[0].PRODUCTS;
                        vm.customerSettings = response.data.systemsettings[0].CUSTOMER;

                    }else {
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});

                }

            )}


        function updateSettings(setting_name) {
            UtilsService.loader().show();
            var settings = [];
            switch (setting_name) {
                case    'vacation':
                    var setting_type =  Definitions.SettingTypes.VACATION;
                    for(var j in vm.vacationSettings){
                        var setting={};
                        setting.setting_id = vm.vacationSettings[j].id;
                        setting.value = vm.vacationSettings[j].value;
                        setting.status = vm.vacationSettings[j].status;
                        settings.push(setting);
                    }
                    break;
                case    'suspension':
                    setting_type =  Definitions.SettingTypes.SUSPENSION;
                    for(var i in vm.vacationSettings){
                        setting={};
                        setting.setting_id = vm.suspensionSetttings[i].id;
                        setting.value = vm.suspensionSetttings[i].value;
                        setting.status = vm.suspensionSetttings[i].status;
                        settings.push(setting);
                    }
                    break;
                case    'product_settings':
                    setting_type =  Definitions.SettingTypes.PRODUCTS;
                    for(var i in vm.productSettings){
                        setting={};
                        setting.setting_id = vm.productSettings[i].id;
                        setting.value = vm.productSettings[i].value;
                        setting.status = vm.productSettings[i].status;
                        settings.push(setting);
                    }
                    break;
                case    'notifications':
                    setting_type = Definitions.SettingTypes.NOTIFICATION;
                    for(var i in vm.notificationSettings){
                        setting ={};
                        setting.setting_id = vm.notificationSettings[i].id;
                        setting.value = vm.notificationSettings[i].value;
                        setting.status = vm.notificationSettings[i].status;
                        settings.push(setting);
                    }
                    break;
                case    'customer_settings':
                    setting_type = Definitions.SettingTypes.CUSTOMER;
                    for(var i in vm.customerSettings){
                        setting ={};
                        setting.setting_id = vm.customerSettings[i].id;
                        setting.value = vm.customerSettings[i].value;
                        setting.status = vm.customerSettings[i].status;
                        settings.push(setting);
                    }
                    break;
            }
            SettingsService.updateSettings({id:setting_type,setting:settings,updated_by:ShqAdmin.profile.email}).then(function (response) {
                UtilsService.loader().hide();
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    UtilsService.Alert().show('Settings updated successfully',{type:'success',autoClose:true, timeout:1500});
                    $timeout(function () {
                        $window.location.reload(true);
                    },1500);

                }else {
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});


            });


        }

    }]);

}();