/**
 * Created by damilare-konga on 10/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('WalletController', ['$scope','$timeout','$routeParams','StoreService','SharedData','UtilsService', 'WalletService', 'InvoiceService','StoreCache','MerchantSettingsService','Definitions',
        function($scope, $timeout, $routeParams, StoreService, SharedData, UtilsService, WalletService, InvoiceService, StoreCache, MerchantSettingsService, Definitions) {

        var vm = this;
        vm.store_id = $routeParams.store_id;
        vm.Store = SharedData.get();
        vm.invoice_count = 0;
        vm.total_outstanding = 0;
        vm.wallet_summary = {};
        vm.wallet_history = [];
        vm.credit_wallet_data = [];
        vm.store_settings_index = {};
        vm.pagination = {};
            vm.counter=0;
            vm.merchant_ids=[];
            vm.payoutAction={blocked:1,unblocked:0};
            vm.payoutStatus =0;
            vm.settings_id=0;
       var walletPayoutSettings_id = 8;
        var trueValue = 1;
        vm.isFinanceEnabled = UtilsService.Helpers().hasRole("finance");
        vm.merchant_threshold = 0;
        var param_filter = {
            store_id: vm.store_id,
            action:'history',
            page:0,
            order_by: 'created_at DESC',
            filters: {}
        };

        if(typeof vm.Store.shop_name == 'undefined') {
            StoreService.getStoreDetail({action:vm.store_id, embed:"verification,settings", fields: "*, verification.*,settings.*"}).then(function(response){
                if(response.status == 'success'){
                    vm.Store = response.data;
                    if(response.data.settings && response.data.settings.length > 0) {
                        vm.store_settings_index = {};
                        for(var i = 0; i < response.data.settings.length; i++) {
                            vm.store_settings_index[response.data.settings[i].setting_id] = response.data.settings[i];
                        }
                    }

                    SharedData.set(response.data, true);
                }else{
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
            }, function (error){

            });
        } else {
            vm.store_settings_index = {};
            if(vm.Store.settings) {
                for (var i = 0; i < vm.Store.settings.length; i++) {
                    vm.store_settings_index[vm.Store.settings[i].setting_id] = vm.Store.settings[i];
                    if ((vm.Store.settings[i].setting_id == walletPayoutSettings_id) && (vm.Store.settings[i].value == trueValue)) {
                        vm.payoutStatus = vm.Store.settings[i].value;
                        vm.settings_id = vm.Store.settings[i].setting_id;
                        break;
                    }
                }
            }

        }

        $timeout(function(){
            loadHistory(param_filter);
            loadAllPossibleSettings();
        }, 10);


        vm.nextPage = function(page) { goToNext(page);}

        function goToNext(page) {
            param_filter.page = page;
            loadHistory(param_filter);
        }


        WalletService.getSummary({store_id: vm.store_id, action:'summary'}).then(function (response) {
            if(response.status === 'success') {
                vm.wallet_summary = response.data;
            }
        });

        function loadHistory(params) {
            WalletService.getHistory(params).then(function (response) {
                if(response.status === 'success') {
                    vm.wallet_history = [];
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;
                    if(response.data.list.length > 0) {
                        for(var i = 0; i < response.data.list.length; i++) {
                            vm.wallet_history.push(response.data.list[i]);
                        }
                    }
                }
            });
        }

        InvoiceService.pending({action:'pending', store_id:vm.store_id}).then(function (response) {
            if(response.status === 'success') {
                vm.total_outstanding = response.data.total_amount;
                vm.invoice_count = response.data.invoices;
            }
        });

        vm.showMerchantBlockPayoutModal = function()
        {
            UtilsService.Modal().show('views/modal-templates/blockMerchantPayout.html',{
                title:'Block Merchant Wallet Payout'.toUpperCase(),
                showDefaultButtons:true,
                buttons:[{
                    label:'Block Merchant Payout',
                    name:'block merchant',
                    onClick: function() {
                        WalletService.blockMerchantPayout([vm.store_id]).then(function (response) {
                            if(response.status =='success') {
                                StoreCache.removeAll();
                                  UtilsService.Modal().close();
                                if(response.data.success[0].status == true) {
                                    UtilsService.Alert().show("Merchant(s) Payout has been Successfully Blocked " + "", {
                                        type: 'success',
                                        autoClose: true,
                                        timeout: 5000
                                    });
                                    setTimeout(function () {
                                        location.reload(true);
                                    }, 5000);
                                    if (response.data.success.length > 0) {
                                        for (var i = 0; i < response.data.success.length; i++) {
                                            vm.counter++;
                                            vm.merchant_ids.push(response.data.success[i]);
                                        }
                                    }
                                }
                                if(response.data.success[0].status ==false)
                                {
                                    UtilsService.Alert().show(response.data.success[0].error_message, {type:'danger', autoClose:true, timeout:5000});

                                }
                            }else{
                                UtilsService.Modal().close();
                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                            }

                        },function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                        });
                    }
                }]
            });
        }

        vm.showUnBlockPayoutModal = function()
        {
            UtilsService.Modal().show('views/modal-templates/unblockMerchantPayout.html',{
                title:'UnBlock Merchant Wallet Payout'.toUpperCase(),
                showDefaultButtons:true,
                buttons:[{
                    label:'UnBlock Merchant Payout',
                    name:'unblock merchant',
                    onClick: function() {
                        WalletService.unblockMerchantPayout([vm.store_id]).then(function (response) {
                            if(response.status =='success') {
                                UtilsService.Modal().close();
                                StoreCache.removeAll();
                                if(response.data.success[0].status == true) {
                                    UtilsService.Alert().show("Merchant(s) Payout has been Successfully UnBlocked " + "", {
                                        type: 'success',
                                        autoClose: true,
                                        timeout: 5000
                                    });
                                    setTimeout(function () {
                                        location.reload();
                                    }, 5000);
                                    if (response.data.success.length > 0) {
                                        for (var i = 0; i < response.data.success.length; i++) {
                                            vm.counter++;
                                            vm.merchant_ids.push(response.data.success[i]);
                                        }
                                    }
                                }
                                if(response.data.success[0].status ==false)
                                {
                                    UtilsService.Alert().show(response.data.success[0].error_message, {type:'danger', autoClose:true, timeout:5000});

                                }
                            }else{
                                UtilsService.Modal().close();
                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                            }

                        },function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                        });
                    }
                }]
            });
        }

        vm.showCreditModal = function (type) {
            UtilsService.Modal().show('views/modal-templates/credit_merchant.html',{
                title: type.toUpperCase() + ' Merchants Wallet',
                showDefaultButtons:true,
                buttons:[
                    {
                        label:type.toUpperCase() + ' Wallet',
                        name: type + ' Wallet',
                        onClick: function (param) {
                            var data = {action: type, merchant_id: vm.store_id, amount: param.amount, reference: param.reference};
                            vm.credit_wallet_data.push(data);
                            if(typeof param.sendNotification == 'undefined') {
                                param.sendNotification = 0;
                            }
                            WalletService.updateMerchantAccount(vm.credit_wallet_data, type, param.sendNotification).then(function (response) {

                                vm.credit_wallet_data = [];
                                if(response.status == 'success') {
                                    UtilsService.Modal().close();
                                    if (response.data[0].status === 'successful') {
                                        UtilsService.Alert().show("Merchant has been Successfully " + type + "ed", {type:'success', autoClose:true, timeout:5000});
                                        setTimeout(function () {
                                            location.reload();
                                        }, 5000);
                                    }
                                    if (response.data[0].status === 'failed') {
                                        UtilsService.Alert().show(response.data[0].message, {type:'danger', autoClose:true, timeout:5000});
                                    }
                                }else{
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                                }

                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                            });
                        }
                    }
                ]
            });
        }

        function loadAllPossibleSettings() {
            MerchantSettingsService.getAllSettings({}).then(function (response) {
                if(response.status == 'success'){
                    if(response.data.list.length >0){
                        for(var k =0 ; k < response.data.list.length ; k++){
                            if(response.data.list[k].entity_id == Definitions.MerchantSettings.PAYOUT_THRESHOLD_SETTING
                                && response.data.list[k].entity_id in vm.store_settings_index){
                                vm.merchant_threshold = vm.store_settings_index[response.data.list[k].entity_id].value;
                                break;
                            }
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
    }]);
}();
