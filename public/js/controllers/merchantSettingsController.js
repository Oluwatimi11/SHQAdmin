/**
 * Created by itunu.babalola on 1/26/17.
 */

'use strict';

!function() {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('MerchantSettingsController',['$scope','$timeout','$routeParams','$window','MerchantSettingsService','MerchantSettingsCache','UtilsService','SharedData','StoreService','Definitions',
        function($scope, $timeout, $routeParams,$window, MerchantSettingsService, MerchantSettingsCache, UtilsService, SharedData,StoreService,Definitions){
            var vm = this;
            vm.store_id = $routeParams.store_id;
            vm.Store = SharedData.get();
            vm.merchant_settings = [];
            vm.pagination = {};
            vm.perculiar_merchant_settings =[];
            vm.check = check;
            vm.checked = false;
            vm.nextPage = function(page) { goToNext(page); };

            $timeout(function(){
                loadSettingsPeculiarToMerchant(function () {
                    loadAllPossibleSettings();
                });
            }, 1);


            if(typeof vm.Store.shop_name == 'undefined') {
                StoreService.getStoreDetail({action:vm.store_id, embed:"verification", fields: "*, verification.*"}).then(function(response){
                    if(response.status == 'success') {
                        vm.Store = response.data;
                        SharedData.set(response.data);
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function () {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
                });
            }

            function loadAllPossibleSettings(page) {
                MerchantSettingsService.getAllSettings({filters: {'entity_type_id': Definitions.SettingEntity.MERCHANT},page:page, count: vm.pagination.count}).then(function (response) {
                    if(response.status == 'success'){
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.total_count = response.data.total_count;
                        if(response.data.list.length >0){
                            vm.merchant_settings=[];
                            for(var k =0 ; k < response.data.list.length ; k++){
                                response.data.list[k].selected = check(response.data.list[k].entity_id);
                                vm.merchant_settings.push(response.data.list[k]);
                            }
                        }
                    }else {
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


            function check(setting_id) {
                 return vm.perculiar_merchant_settings.indexOf(setting_id) >= 0 ? 1 : 0;
            }


            function goToNext(page) {
                loadSettingsPeculiarToMerchant(function () {
                    loadAllPossibleSettings(page);
                },page);

            }
            vm.changePageSize = function (value) {
                vm.pagination.count = value;
                loadSettingsPeculiarToMerchant(function () {
                    loadAllPossibleSettings(vm.pagination);
                },value);

            }

            function loadSettingsPeculiarToMerchant(callback,page) {
                MerchantSettingsService.getStoreSettings({store_id:vm.store_id, page:page}).then(function (response) {
                    if(response.status == 'success'){
                        if(response.data.list.length >0){
                            for(var k =0 ; k < response.data.list.length ; k++){
                                if(parseInt(response.data.list[k].value) > 0) {
                                    vm.perculiar_merchant_settings.push(response.data.list[k].setting_id);
                                }
                            }
                        }
                        if(typeof callback == 'function') {
                            callback();
                        }
                    }else {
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




            vm.updateAMerchantModal = function () {
                if(vm.store_id != null){
                    var ar = [];
                    var status = null;
                    if(vm.merchant_settings) {
                        for(var setting in vm.merchant_settings) {

                            if(vm.merchant_settings[setting].selected == '0' || vm.merchant_settings[setting].selected == '1') {
                                status = vm.merchant_settings[setting].selected  == '1' ? vm.merchant_settings[setting].selected : vm.merchant_settings[setting].selected;
                                ar.push({setting_id:vm.merchant_settings[setting].entity_id, value:status});
                            }
                        }
                    }

                    UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html' ,{
                        title:'Update Merchant Setting',
                        showDefaultButtons:true,
                        mscope: vm,
                        store_id : vm.store_id,
                        buttons:[{
                            label :'Continue',
                            name :'proceed',
                            onClick: function (param) {
                                MerchantSettingsService.updateStoreSettings({setting:ar,store_id:param.store_id}).then(function (response) {
                                    if(response.status == Definitions.NetworkStatus.SUCCESS){
                                        UtilsService.Modal().close();
                                        UtilsService.Alert().show('Merchant setting updated succesfully  Please wait......', {type:'success', autoClose:true, timeout:30000});
                                        $timeout(function(){
                                            $window.location.reload();
                                        }, 5000);

                                    }else {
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
                        }]

                    });
                }
            }
        }]);

}();