/**
 * Created by akin.akindolani on 7/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('invoiceSettingController', ['$scope','$timeout','$routeParams','InvoiceSettingsService','SharedData','UtilsService','Definitions','$window', function($scope, $timeout, $routeParams, InvoiceSettingsService, SharedData, UtilsService, Definitions, $window) {
        var vm = this;
        vm.invoiceSettings = [];

        $timeout(function () {
            getInvoiceSettings();
        });
        
        vm.updateSetting = updateSetting;


        function getInvoiceSettings() {
            InvoiceSettingsService.getAll().then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.invoiceSettings = response.data;
                    vm.fieldTypeValues = Definitions.FIELDTYPESVALUES;
                }else {
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
            });
        }

        function updateSetting() {
            InvoiceSettingsService.updateSetting({settings: vm.invoiceSettings}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    UtilsService.Alert().show("Invoice settings updated successfully. Please wait...", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                        $window.location.reload();
                    }});
                }else {
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
            });
        }

    }]);

}();