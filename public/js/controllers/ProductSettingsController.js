/**
 * Created By Ekun Omowunmi
 */

 'use strict';

 !function(){
    var app = angular.module('ShqAdmin.controllers');
    app.controller('ProductSettingsController',['$scope','$timeout','$routeParams','$window','ProductSettingsService','ProductSettingsCache','UtilsService','SharedData','ProductService','Definitions',
        function ($scope, $timeout, $routeParams, $window, ProductSettingsService, ProductSettingsCache, UtilsService,SharedData,ProductService,Definitions){
            var vm = this;
            vm.entity_id = $routeParams.product_id;
            vm.RANGE_TYPE = '1';
            vm.FLAG_TYPE = '2';
            vm.NUMBER_TYPE ='3';
            vm.STRING_TYPE = '4';
            vm.Product = SharedData.get();
            vm.settings_in_product = [];
            vm.all_product_settings = [];
            vm.found_settings = {};
            vm.full_settings_in_product = [];
            vm.param_filter = {
                count: 20
            }

            $timeout(function(){
                loadSettingsInProduct(function() {
                    loadAllProductSettings();
                });
            },10);

            if(typeof vm.Product.name == 'undefined'){
                ProductService.getDetail({product_id:vm.entity_id}).then(function(response){
                    if(response.status == Definitions.NetworkStatus.SUCCESS){
                        vm.Product = response.data;
                    }
                });
            }

            vm.check = function (setting_id) {
                return vm.settings_in_product.indexOf(setting_id) >= 0 ? 1 : 0;
           }
           vm.checkValue = function (setting_id) {
                vm.found_settings = vm.full_settings_in_product.find(function(setting) {
                    return (setting.setting_id == setting_id ? setting.value: null);
                });
                if(vm.found_settings){
                    return vm.found_settings.value;
                } else {
                    return;
                }
                
           }
            function loadSettingsInProduct(callback){
                ProductSettingsService.getProductSettings({product_id:vm.entity_id}).then(function (response) {
                    if(response.status == 'success') {
                        if (response.data.list.length > 0) {
                            for (var i = 0; i < response.data.list.length; i++) {
                                if(response.data.list[i].value > 0){
                                    vm.settings_in_product.push(response.data.list[i].setting_id);
                                    response.data.list[i].value = parseInt(response.data.list[i].value);
                                    vm.full_settings_in_product.push(response.data.list[i]);
                                }
                            }
                        }
                        if(typeof callback == 'function') {
                            callback();
                        }
                    }
                    else {
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                },function (error) {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
                });
            }

            function loadAllProductSettings(){
                var filter = []
                filter.push({
                    field: 'entity_type_id',
                    value : 2
                });
                vm.param_filter.filters = JSON.stringify(filter);
                ProductSettingsService.getAllProductSettings(vm.param_filter).then(function (response) {
                    if(response.status == 'success') {
                        if (response.data.list.length > 0) {
                            for (var i = 0; i < response.data.list.length; i++) {
                                if(response.data.list[i].name){
                                    vm.all_product_settings.push(response.data.list[i]);
                                }
                            }
                        }
                    }
                    else {
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                },function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
                });
            }

            vm.updateProductSettingModal = function() {
                 var params = [];
                 var status = null;
                 if(vm.all_product_settings){
                     for(var setting in vm.all_product_settings) {
                        if(vm.all_product_settings[setting].selected == '0' || vm.all_product_settings[setting].selected == '1') {
                            status = vm.all_product_settings[setting].selected;
                            params.push({setting_id:vm.all_product_settings[setting].entity_id, value:status});
                        }
                        else{
                            status = vm.all_product_settings[setting].value ? vm.all_product_settings[setting].value : 0;
                            params.push({setting_id:vm.all_product_settings[setting].entity_id, value:status});
                        }
                    }
                 }
                 UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html', {
                     title: 'Update Product Settings',
                     showDefaultButtons:true,
                     mscope: vm,
                     entity_id : vm.entity_id,
                     buttons:[{
                         label :'Continue',
                         name :'proceed',
                         onClick: function (param) {
                            ProductSettingsService.updateProductSettings({setting:params,product_id:param.entity_id}).then(function (response) {
                                 if(response.status == Definitions.NetworkStatus.SUCCESS){
                                     UtilsService.Modal().close();
                                     UtilsService.Alert().show('Product setting updated succesfully  Please wait......', {type:'success', autoClose:true, timeout:30000});
                                     $timeout(function(){
                                         $window.location.reload();
                                     }, 5000);

                                 }else {
                                     if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                                         UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:10000});
                                     }else{
                                         UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:10000});
                                     }
                                 }
                             },function () {
                                 UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:10000});
                             });
                         }
                     }]
                 });
            }
        }])
 }();