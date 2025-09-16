/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('StoreController', ['$scope','StoreService','$timeout','$location', 'MerchantService', 'UtilsService','StoreUtility','Definitions','$route','$window','WalletService', 'PromoService', 'StoreCache','$routeParams',function($scope, StoreService, $timeout, $location, MerchantService, UtilsService, StoreUtility, Definitions, $route, $window, WalletService, PromoService, StoreCache,$routeParams) {
        var vm = this;
        vm.query = {};
        vm.onFilterClick = onFilterClick;
        vm.stores = [];
        vm.merchant_settings =[];
        vm.checkedStores = {};
        vm.check_length = 0;
        vm.all_checked = false;
        vm.pagination = {};
        var max_cap = 100;
        vm.scheduled_at = null;
        vm.suspensionReasons = [];
        vm.bulkCreditDebitData = null;
        vm.bulkCreditDebitErrors = [];
        vm.bulkQAData = null;
        vm.bulkKpayData = null;
        vm.merchant_ids=[];
        vm.param_filter = {
            count: 20
        };
        vm.activate =1;
        vm.deactivate =0;
        vm.setting_details ={};
        var view_param = {};
        vm.search_params = $location.search();
        vm.isFinanceEnabled = UtilsService.Helpers().hasRole("finance");
        vm.totalWalletRepayment = '0.00';
        var settings_params = {};
        vm.activatePromo = activatePromo;
        vm.updateKpayAccess = updateKpayAccess;
        vm.all_promos = [];
        var promo_params  = {};
        vm.enable_promo = '0';
        vm.promo_merchan_list = [];

        if(typeof vm.search_params.to_date != 'undefined') {
            view_param.from_date = vm.search_params.from_date;
            view_param.to_date = vm.search_params.to_date;
        }else{
            view_param.from_date = vm.search_params.from_date;
            view_param.to_date = "";
        }

        var filter_params = {
            count: vm.param_filter.count
        };
        if(typeof vm.search_params.to_date != 'undefined' || typeof vm.search_params.to_date != 'undefined') {
            filter_params.filters = JSON.stringify([{field:'registered_at', value: ">= " + view_param.from_date},{field:'registered_at', value: "<= " + view_param.to_date}]);
        }

        StoreUtility.getSuspensionReasons().then(function (response) {
            if(response.status == 'success') {
                vm.suspensionReasons = response.data;
            }else{
                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
            }
        }, function () {
            UtilsService.Alert().show("This page is not fully initialized. Could not load suspension reasons. ", {type:'danger', autoClose:true, timeout:5000});
        });

        $timeout(function(){
            loadSettings(settings_params);
            loadStores(filter_params);
        }, 10);

        vm.nextPage = function(page) {
            goToNext(page); };
        vm.changePageSize = function (value) {
            vm.param_filter.count = value;
            loadStores(vm.param_filter);
        };
        vm.checkStores = checkStores;
        vm.checkedLength = function () {
            return Object.keys(vm.checkedStores).length;
        };
        vm.setDate = function (selectedDate) {
            vm.scheduled_at = (new Date(selectedDate)).toISOString().slice(0,10);
        };

        vm.onCSVReady = function (data, error) {
            if(data.data.length == 0 || error.length > 0 || data.errors.length > 0) {
                UtilsService.Modal().close();
                UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: merchant_id,amount,reference", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            if(data.data.length > max_cap) {
                UtilsService.Modal().close();
                UtilsService.Alert().show("Maximum number of bulk credit/debit exceeded. Maximum number of accounts that can be credited/debited at once is " + max_cap, {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            vm.bulkCreditDebitData = data;
        };


        vm.onQACSVReady = function (data, error) {
            vm.uploadedSkus = [];
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            if (col_count !== 4){
                UtilsService.Modal().close();
                UtilsService.Alert().show("Please make sure you have the fields merchant_id,comments,start_date,end_date in the CSV file", {type:'danger', autoClose:true, timeout:5000});
                if(data_headers.includes('merchant_id') && data_headers.includes('comments') && data_headers.includes('start_date') && data_headers.includes('end_date')){return;}
                else{
                    UtilsService.Alert().show("Please make sure you have the fields merchant_id,comments,start_date,end_date in the CSV file", {type:'danger', autoClose:true, timeout:5000});
                }
            }
            if (error.length > 0){
                UtilsService.Modal().close();
                UtilsService.Alert().show("The file is corrupt, please check and upload again.", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            vm.bulkQAData = data;
        };

        vm.walletRepayments = function(){
            WalletService.getOutstandingWalletPayments().then(function (response) {
                if(response.status == 'success') {
                    vm.totalWalletRepayment = response.data;
                    UtilsService.Modal().show("views/modal-templates/prompt_wallet_payment.html", {
                        title: "Wallet Repayments For Merchants",
                        mscope: vm,
                        showDefaultButtons: true,
                        buttons: [{
                            name: 'proceed',
                            label: 'Proceed',
                            onClick:function() {
                                var confirmation = prompt("YOU ARE ABOUT TO RESCHEDULE WALLET PAYMENTS FOR MERCHANT(S) FOR A TOTAL SUM OF " + vm.totalWalletRepayment +  " IF YOU WANT TO PROCEED TYPE REPAYMENT IN CAPITAL LETTER.", "");
                                if(confirmation != null) {
                                    WalletService.rescheduleWalletPayment();
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show("Repayment has been successfully rescheduled. " , {type:'success', autoClose:true, timeout:5000});
                                }

                            }
                        },
                            {
                                name: 'download',
                                label: 'Download',
                                onClick:function() {
                                         WalletService.downloadFailedWalletPayments().then(function (response) {
                                             vm.downloadCsv(response.data);
                                         });
                                }
                            }]
                    });
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                }
            }, function () {
                UtilsService.Alert().show("This page is not fully initialized. Could not load total pending wallet payments. ", {type:'danger', autoClose:true, timeout:5000});
            });

        };

        vm.downloadCsv = function (records) {
            var csvContent = '';
            var csvName = '';

            csvName = 'failed_wallet_repayments.csv';
            csvContent = convertToCSV(records);

            UtilsService.download(csvContent, csvName, 'text/csv');
        };

        function convertToCSV(objArray) {

            if(!(objArray instanceof Array)) return '';

            var array = typeof objArray != 'object' ? JSON.parse(objArray) : objArray;
            var str = '';

            if(str == ''){
                var headers = '';
                for (var index in array[0]) {
                    if (headers != '') headers += ','
                       headers += index;
                }
                str += headers + '\n';
            }

            for (var i = 0; i < array.length; i++) {
                var line = '';

                for (var index in array[i]) {
                    if (line != '') line += ','
                    line += array[i][index];
                }
                str += line + '\n';
            }
            return str;
        }
        vm.onKPAYCSVReady = function (data, error) {
            vm.uploadedSkus = [];
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            if (col_count !== 1){
                UtilsService.Modal().close();
                UtilsService.Alert().show("Please make sure you have only the merchant_id field in the CSV file", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            if (data_headers.indexOf('merchant_id') === 1){
                UtilsService.Modal().close();
                UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following field: merchant_id", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            if (error.length > 0){
                UtilsService.Modal().close();
                UtilsService.Alert().show("The file is corrupt, please check and upload again.", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            vm.bulkKpayData = data;
        };

        vm.bulkCreditDebit = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_merchant_credit_debit.html", {
                title:"Merchant Credit / Debit",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function(param) {
                        if (vm.bulkCreditDebitErrors.length != 0) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Sorry, Cannot Proceed, Upload a CSV for a New Transaction Batch", {type:'info', autoClose:true, timeout:5000});
                            return;
                        }
                        if(vm.bulkCreditDebitData == null) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: merchant_id,amount,reference", {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }

                        if(vm.bulkCreditDebitData.data.length > max_cap) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Maximum number of bulk credit/debit exceeded. Maximum number of accounts that can be credited/debited at once is " + max_cap, {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }

                        if(param.selectedAction.trim().length == 0) {
                            UtilsService.Alert().show("Invalid Action type selected." , {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }
                        var total_amount = 0;
                        vm.bulkCreditDebitData.data.forEach(function(v) {
                            total_amount += v.amount;
                        });
                        var total_merchant = Object.keys(vm.bulkCreditDebitData.data).length;
                        var confirmation = prompt("YOU ARE ABOUT TO " + param.selectedAction.toString().toUpperCase() + " " + total_amount + " TO " + total_merchant + " MERCHANT(S). IF YOU WANT TO PROCEED TYPE THE TRANSACTION IN CAPITAL LETTER.", "");
                        if(confirmation != null && confirmation == param.selectedAction.toString().toUpperCase()) {
                            if(typeof param.sendNotification == 'undefined') {
                                param.sendNotification = 0;
                            }
                            WalletService.updateMerchantAccount(vm.bulkCreditDebitData.data, param.selectedAction, param.sendNotification).then(function (response) {
                                if(response.status == 'success') {
                                    if(response.data.length == 0) {
                                        UtilsService.Modal().close();
                                        UtilsService.Alert().show("Merchants wallet updated successfully " , {type:'success', autoClose:true, timeout:5000});
                                    }else{
                                        vm.bulkCreditDebitData = null;
                                        vm.bulkCreditDebitErrors = response.data;
                                    }
                                    $route.reload();

                                }else{
                                    UtilsService.Modal().close();
                                    var msg = "There was an error "+param.selectedAction+ "ing these merchants. Please ensure you have the permission to do so.";
                                    if(typeof response.message != 'undefined') {
                                        msg = response.message;
                                    }
                                    UtilsService.Alert().show(msg , {type:'danger', autoClose:true, timeout:5000});
                                    $route.reload();
                                }
                            }, function () {
                                UtilsService.Modal().close();
                                UtilsService.Alert().show(Definitions.Errors.NetworkError , {type:'danger', autoClose:true, timeout:5000});
                                $route.reload();
                            });
                        }else{
                            alert("Action Mismatch. I am exiting...");
                            window.location.reload();
                        }

                    }
                }]
            });
        };

        $scope.$watch(function () {
            return vm.checkedStores;
        }, function (new_val) {
            vm.check_length = 0;
            for(var d in new_val) {
                if(new_val[d] == 1) {
                    vm.check_length += 1;
                }
            }
        }, true);

        $scope.$watch(function () {
            return vm.all_checked;
        }, function (newValue) {
            checkStores(newValue);
        }, true);

        vm.updateSettingsModal = function () {
            var store_ids =[];
            for (var store in vm.checkedStores) {
                if(vm.checkedStores[store] ==1){
                    store_ids.push(store);
                }
            }
            if(store_ids.length > 0){
                  UtilsService.Modal().show('views/modal-templates/update_merchants_settings.html' ,{
                      title:'Update Merchants Setting',
                      showDefaultButtons:true,
                      mscope: vm,
                      setting: vm.merchant_settings,
                      action:'settings',
                      merchant : store_ids,
                     /* settings:settings_array,*/
                      buttons:[{
                          label :'Save changes',
                          name :'proceed',
                          onClick: function (params) {
                              var ar = [];
                              var status = null;

                              if(params.selections) {
                                  for(var setting in params.selections) {
                                      if(params.selections[setting].activate == '1' || params.selections[setting].deactivate == '0') {
                                          status = params.selections[setting].activate == '1' ? params.selections[setting].activate : params.selections[setting].deactivate;
                                          ar.push({setting_id:setting, value:status});
                                      }

                                  }
                              }
                              UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',{
                                  title:'Confirmation',
                                  showDefaultButtons:true,
                                  settings:params.ar,
                                  merchant:params.merchant,
                                  buttons:[{
                                      label :'Yes',
                                      name:'yes',
                                      onClick: function (params) {
                                          StoreService.updateMerchantSettings({setting:ar,merchant:params.merchant}).then(function (response) {
                                              if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                                  UtilsService.Modal().close();
                                                  UtilsService.Alert().show(store_ids.length+' merchant(s) setting has been updated succesfully  please wait....', {type:'success', autoClose:true, timeout:5000});
                                                  $timeout(function(){
                                                      $window.location.reload();
                                                  }, 5000);
                                               }
                                              else {
                                                  UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                                              }
                                          });
                                      }
                                  }]
                              });
                          }
                      }]

                });
            }
        }

        vm.openSuspensionModal = function (status) {
            var store_ids = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    store_ids.push(store);
                }
            }

            if(store_ids.length > 0) {
                vm.checkedStores = {};
                var applicableTitle = "";
                var applicableStatusMessage = "";
                if(status == 'suspend') {applicableTitle = "Store Suspension"; applicableStatusMessage = "suspended";}
                if(status == 'close') {applicableTitle = "Store Closure"; applicableStatusMessage = "closed";}
                if(status == 'open') {applicableTitle = "Restore Stores"; applicableStatusMessage = "restored";}
                UtilsService.Modal().show('views/modal-templates/store_suspension.html', {
                    title:applicableTitle,
                    showDefaultButtons:true,
                    mscope:vm,
                    status:status,
                    reason_id:null,
                    selectedStores: store_ids,
                    suspensionReasons: vm.suspensionReasons,
                    buttons:[{
                        label:'Continue',
                        name:'suspend',
                        onClick:function(param) {
                            StoreUtility.updateStore(status, {scheduled_date: vm.scheduled_at,store_ids: store_ids, reason_id:param.reason_id, comment: param.comment}).then(function (response) {
                                if(response.status == 'success') {
                                    UtilsService.Modal().close();
                                    if(response.data.failed == 0) {
                                        var action_count = response.data.successful == 1 ? ' Store was ' : ' Stores were ';
                                        UtilsService.Alert().show(response.data.successful + action_count + " "+ applicableStatusMessage +" successfully. Refreshing... Please wait.", {type:'success', autoClose:true, timeout:5000});
                                        $timeout(function () {
                                            hardReloadStore();
                                        }, 3000);
                                    }else{
                                        var failed = [];
                                        for(var d in response.data.stores) {
                                            if(response.data.stores[d].status == false) {
                                                failed.push(d);
                                            }
                                        }
                                        UtilsService.Alert().show( "Stores "+ applicableStatusMessage +" successfully, but the listed store(s) failed. Store IDs:" + (failed.join(",")), {type:'danger', autoClose:true, timeout:5000});
                                        $route.reload();
                                    }
                                }else{
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                                }
                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                            });
                        }}
                    ]
                });
            }

        };

        vm.selfFulfilModal = function (status) {
            var store_ids = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    store_ids.push(store);
                }
            }

            if(store_ids.length > 0) {
                vm.checkedStores = {};
                var applicableTitle = "";
                var applicableStatusMessage = "";
                if(status == 'enable') {applicableTitle = "Store Self Fulfil"; applicableStatusMessage = "enabled";}
                if(status == 'disable') {applicableTitle = "Store Self Fulfil"; applicableStatusMessage = "disabled";}
                UtilsService.Modal().show('views/modal-templates/store_self_fulfil.html', {
                    title:applicableTitle,
                    showDefaultButtons:true,
                    mscope:vm,
                    status:status,
                    selectedStores: store_ids,
                    buttons:[{
                        label:'Continue',
                        name:'update',
                        onClick:function() {
                            var allowed_upload_count = 500;
                            if(store_ids.length > allowed_upload_count){
                                UtilsService.Alert().show("You cannot select more than" + allowed_upload_count + "stores at once for this operation", {type:'danger', autoClose:true, timeout:5000});
                                UtilsService.Modal().close();
                                return;

                            }
                            StoreUtility.updateSelfFulfil(status, {store_ids: store_ids}).then(function (response) {
                                if(response.status == 'success') {
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show("The selected store(s) were successfully " + " " + applicableStatusMessage +" for Self Fulfil.", {type:'success', autoClose:true, timeout:5000});
                                    $timeout(function () {
                                        hardReloadStore();
                                    }, 3000);
                                }else{
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                                }
                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                            });
                        }}
                    ]
                });
            }

        };

        function updateKpayAccess(status) {
            var merchant_ids = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    merchant_ids.push(store);
                }
            }
            switch (status){
                case 'enable':
                    StoreService.updateKpayAccess({action:status,merchant_ids:merchant_ids}).then(function (response) {
                        if(response.status == 'success'){
                            UtilsService.Alert().show("KongaPay enabled successfully", {type:'success', autoClose:true, timeout:1000});
                        }
                    });
                    break;
                case 'disable':
                    StoreService.updateKpayAccess({action:status,merchant_ids:merchant_ids}).then(function (response) {
                        if(response.status == 'success'){
                            UtilsService.Alert().show("KongaPay disabled successfully", {type:'success', autoClose:true, timeout:1000});
                        }
                    });
                    break;
                default:
                    return;
            }
        }
        function activatePromo() {
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    vm.promo_merchan_list.push(store);
                }
            }
            vm.enable_promo = '1';
            if(vm.promo_merchan_list.length > 0){
                vm.checkedStores = {};
            }
            PromoService.getAllPromos().then(function (response) {
                if(response.status == 'success'){
                    vm.all_promos = response.data.list;
                    UtilsService.Modal().show('views/modal-templates/activate_promo_merchants.html', {
                        title: 'Select Promo',
                        showDefaultButtons: true,
                        mscope: vm,
                        buttons: [{
                            label: 'Activate Merchants',
                            name: 'proceed',
                            onClick: function () {
                                UtilsService.Modal().close();
                                promo_params.enable = vm.enable_promo;
                                promo_params.list = vm.promo_merchan_list;
                                PromoService.listMerchants(promo_params).then(function (response) {
                                    if(response.status == 'success'){
                                        UtilsService.Alert().show("Merchants Listed successfully.", {type:'success', autoClose:true, timeout:3000});
                                    }
                                    else{
                                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                                        }else{
                                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                                        }
                                    }
                                });
                            }
                        }]
                    });
                }
            });
        }

        function onFilterClick(data) {
            var filter = [];
            for(var d in data) {
                if(typeof data[d] != 'undefined') {
                    if(d == 'registered_at') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'registered_at',
                                value : data[d]
                            });
                        }

                    }else if(d == 'status') {
                        var statuses = [];
                        for(var st in data[d]) {
                            if(data[d][st]) {
                                statuses.push(st);
                            }
                        }
                        filter.push({
                            field: 'status',
                            value : statuses
                        });
                    }
                    else if(d == 'should_qa') {
                        var should_qa = [];
                        for(var st in data[d]) {
                            if(data[d][st]) {
                                should_qa.push(st);
                            }
                        }
                        filter.push({
                            field: 'should_qa',
                            value : should_qa
                        });
                    }else if(d == 'product_type') {
                        var product_types = [];
                        for(var ptype in data[d]) {
                            if(data[d][ptype]) {
                                product_types.push(ptype);
                            }
                        }
                        filter.push({
                            field : 'product_type.id',
                            value : product_types
                        });
                    }
                    else if(d == 'paid_service_group') {
                        var product_types_group = [];
                        for(var stype in data[d]) {
                            if(data[d][stype]) {
                                product_types_group.push(stype);
                            }
                        }
                        filter.push({
                            field: 'active_paid_service_groups.id',
                            value : product_types_group
                        });
                    }else if(d == 'shop_name') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'shop_name',
                                value : data[d],
                                partial_match: true
                            });
                        }
                    }else if(d == 'email') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'email',
                                value : data[d],
                                partial_match: true
                            });
                        }
                    }else if(d == 'firstname') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'firstname',
                                value : data[d],
                                partial_match: true
                            });
                        }

                    }else if(d == 'merchant_id') {
                        if(data[d].toString().trim().length > 0) {
                            var ids = data[d].split(',');
                            filter.push({
                                field: 'merchant_id',
                                value : ids
                            });
                        }

                    }else{
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: d,
                                value : data[d]
                            });
                        }

                    }
                }
            }
            vm.param_filter.filters = JSON.stringify(filter);
            loadStores(vm.param_filter);
        }

        function goToNext(page) {
            vm.param_filter.page = page;
            loadStores(vm.param_filter);
        }

        function loadSettings(params){
            StoreService.getAllMerchantSettings(params).then(function (response) {
                vm.merchant_settings =[];
                if(response.status =='success'){
                    if(response.data.length >0){
                        for(var k =0 ; k< response.data.length ; k++){
                            vm.merchant_settings.push(response.data[k]);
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
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        function loadStores(params) {
            $timeout(function () {
                if(!('embed' in params)) {params.embed = "";}
                params.embed += "settings,verification";
                if(!('fields' in params)) {params.fields = "";}
                params.fields += "*,settings.*,verification.*";

                StoreService.getAllByFilter(params).then(function (response) {
                    vm.stores = [];

                    if(response.status == 'success') {
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.stores.push(response.data.list[i]);
                            }
                        }
                        vm.all_checked = 0;
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                          UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function (error) {

                });
            })
        }

        function checkStores(value) {
            for(var d in vm.stores) {
                vm.checkedStores[vm.stores[d].merchant_id] =  value;
            }

        }

        function hardReloadStore() {
            StoreCache.removeAll();
            vm.checkedStores = {};
            loadStores(vm.param_filter);
        }

        vm.bulkQAUpdateForCheckedStores = function (action)
        {
            var selectedMerchant_id = [];
            var start_dates = [];
            var end_dates = [];
            var qa_comments = [];
            var counter = 0;
            var counterIndex = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    selectedMerchant_id.push(store);
                    start_dates.push(vm.listing_start);
                    end_dates.push(vm.listing_end);
                    qa_comments.push(vm.qa_comment);
                    counter++;
                    counterIndex.push(counter);
                }
            }
            if(action === 'disallow'){
                var params = {};
                params.action = action;
                params.merchant_ids = selectedMerchant_id;
                params.comments = [];
                params.start_dates = [];
                params.end_dates = [];
                updateQaStatus(params);
            }
            else{
                UtilsService.Modal().show('views/modal-templates/bulk_qa_modal.html', {
                    title: 'Place Merchants on QA',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: 'Done',
                        name: 'proceed',
                        onClick: function () {
                            UtilsService.Modal().close();
                            selectedMerchant_id = [];
                            start_dates = [];
                            end_dates = [];
                            qa_comments = [];
                            counter = 0;
                            counterIndex = [];
                            for(var store in vm.checkedStores) {
                                if(vm.checkedStores[store] == 1) {
                                    selectedMerchant_id.push(store);
                                    start_dates.push(vm.listing_start);
                                    end_dates.push(vm.listing_end);
                                    qa_comments.push(vm.qa_comment);
                                    counter++;
                                    counterIndex.push(counter);
                                }
                            }
                            if(vm.listing_start && vm.listing_end){
                                var params = {};
                                params.action = action;
                                params.merchant_ids = selectedMerchant_id;
                                params.comments = qa_comments;
                                params.start_dates = start_dates;
                                params.end_dates = end_dates;
                                updateQaStatus(params);
                            }
                            else{
                                UtilsService.Alert().show("Please Select QA Period", {type: 'danger', autoClose: true, timeout: 5000});
                            }
                        }
                    }]
                });
            }
        };

       function updateQaStatus(params) {
           MerchantService.bulkQAUpdate(params).then(function (response) {
               UtilsService.Modal().close();
               if (response.status === Definitions.NetworkStatus.SUCCESS) {
                   var message = "";
                   if (params.action === 'disallow'){
                       message = "Merchants unmarked for QA verification successfully";
                   }else{
                       message = "Merchants marked for QA verification successfully";
                   }
                   UtilsService.Alert().show(message, {type: 'success', autoClose: true, timeout: 5000});
                   setTimeout(function () {
                       location.reload(true);
                   }, 5000);
               }else {
                   UtilsService.Alert().show("Something went wrong, Please retry later", {type: 'danger', autoClose: true, timeout: 5000});
               }
           }, function () {
               UtilsService.Alert().show("Network Error!, Please try again later", {type: 'danger', autoClose: true, timeout: 5000});
           });
       }

        vm.showMerchantBlockPayoutModal = function()
        {
            var selectedMerchant_id = [];
            var counter = 0;
            var counterIndex = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    selectedMerchant_id.push(store);
                    counter++;
                    counterIndex.push(counter);
                }
            }

            UtilsService.Modal().show('views/modal-templates/blockMerchantPayout.html',{
                title:'Block Merchant Wallet Payout'.toUpperCase(),
                showDefaultButtons:true,
                buttons:[{
                    label:'Block Merchant Payout',
                    name:'block merchant',
                    onClick: function() {
                            WalletService.blockMerchantPayout(selectedMerchant_id).then(function (response) {
                                if (response.status == 'success') {
                                    UtilsService.Modal().close();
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

                                    if (response.data.success[0].status == false) {
                                        UtilsService.Alert().show(response.data.success[0].error_message, {
                                            type: 'danger',
                                            autoClose: true,
                                            timeout: 5000
                                        });

                                    }
                                } else {
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show(response.message, {
                                        type: 'danger',
                                        autoClose: true,
                                        timeout: 5000
                                    });
                                }

                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 5000
                                });
                            });

                    }
                }]
            });
        };

        vm.showUnBlockPayoutModal = function()
        {
            var selectedMerchant_id = [];
            var counter = 0;
            var counterIndex = [];
            for(var store in vm.checkedStores) {
                if(vm.checkedStores[store] == 1) {
                    selectedMerchant_id.push(store);
                    counter++;
                    counterIndex.push(counter);
                }
            }
            UtilsService.Modal().show('views/modal-templates/unblockMerchantPayout.html',{
                title:'Block Merchant Wallet Payout'.toUpperCase(),
                showDefaultButtons:true,
                buttons:[{
                    label:'UnBlock Merchant Payout',
                    name:'Unblock merchant',
                    onClick: function() {
                        WalletService.blockMerchantPayout(selectedMerchant_id).then(function (response) {
                            if (response.status == 'success') {
                                UtilsService.Modal().close();
                                UtilsService.Alert().show("Merchant(s) Payout has been Successfully UnBlocked " + "", {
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

                                if (response.data.success[0].status == false) {
                                    UtilsService.Alert().show(response.data.success[0].error_message, {
                                        type: 'danger',
                                        autoClose: true,
                                        timeout: 5000
                                    });

                                }
                            } else {
                                UtilsService.Modal().close();
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 5000
                                });
                            }

                        }, function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 5000
                            });
                        });

                    }
                }]
            });
        };

        vm.bulkKpayAccess = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_kpay_access.html", {
                title:"Merchant KongaPay Update",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function(param) {

                        if(vm.bulkKpayData == null) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: merchant_id", {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }

                        var params = {};
                        params.merchant_ids = UtilsService.arrayColumn(vm.bulkKpayData.data, 'merchant_id');
                        params.action = vm.selectedAction;
                        if (params.action == null){
                            UtilsService.Alert().show("Pls select an action to perform", {type: 'danger', autoClose: true, timeout: 5000});
                            return;
                        }
                        StoreService.updateKpayAccess({action:params.action,merchant_ids:params.merchant_ids}).then(function (response) {
                            UtilsService.Modal().close();
                            if(response.status == 'success'){
                                UtilsService.Alert().show("KongaPay Access Updated successfully", {type:'success', autoClose:true, timeout:1000});
                            }
                            else {
                                UtilsService.Alert().show("Something went wrong, Please retry later", {type: 'danger', autoClose: true, timeout: 5000});
                            }
                        });
                    }
                }]
            });
        };


        vm.bulkQA = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_merchant_qa_update.html", {
                title:"Merchant QA Update",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function(param) {

                        if(vm.bulkQAData == null) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: merchant_id", {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }

                        var params = {};
                        params.merchant_ids = UtilsService.arrayColumn(vm.bulkQAData.data, 'merchant_id');
                        params.comments = UtilsService.arrayColumn(vm.bulkQAData.data, 'comments');
                        params.start_dates = UtilsService.arrayColumn(vm.bulkQAData.data, 'start_dates');
                        params.end_dates = UtilsService.arrayColumn(vm.bulkQAData.data, 'end_dates');
                        params.action = vm.selectedAction;
                        if (params.action == null){
                            UtilsService.Alert().show("Pls select an action to perform", {type: 'danger', autoClose: true, timeout: 5000});
                            return;
                        }
                        MerchantService.bulkQAUpdate(params).then(function (response) {
                            UtilsService.Modal().close();
                            if (response.status === Definitions.NetworkStatus.SUCCESS){
                                var message = "";
                                if (params.action === 'disallow'){
                                    message = "Merchants unmarked for QA verification successfully";
                                }else{
                                    message = "Merchants marked for QA verification successfully";
                                }
                                UtilsService.Alert().show(message, {type: 'success', autoClose: true, timeout: 5000});
                            }else {
                                UtilsService.Alert().show("Something went wrong, Please retry later", {type: 'danger', autoClose: true, timeout: 5000});
                            }
                        }, function () {
                            UtilsService.Alert().show("Network Error!, Please try again later", {type: 'danger', autoClose: true, timeout: 5000});
                        });
                    }
                }]
            });
        };

        vm.downloadCsv = function (type) {
                var csvName = 'bulk_update_kpay_access.csv';
                var csvContent = "merchant_id";
            download(csvContent, csvName, 'text/csv');
        };

        /**
         *
         * @param content
         * @param fileName
         * @param mimeType
         * @returns {*}
         */
        function download (content, fileName, mimeType) {
            var a = document.createElement('a');
            mimeType = mimeType || 'application/octet-stream';

            if (navigator.msSaveBlob) { // IE10
                return navigator.msSaveBlob(new Blob([content], { type: mimeType }), fileName);
            } else if ('download' in a) { //html5 A[download]
                a.href = 'data:' + mimeType + ',' + encodeURIComponent(content);
                a.setAttribute('download', fileName);
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                return true;
            } else { //do iframe dataURL download (old ch+FF):
                var f = document.createElement('iframe');
                document.body.appendChild(f);
                f.src = 'data:' + mimeType + ',' + encodeURIComponent(content);

                setTimeout(function() {
                    document.body.removeChild(f);
                }, 333);
                return true;
            }
        };


    }]);

}();