/**
 * Created by akin.akindolani on 7/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('StoreDetailController', ['$scope','$timeout','$routeParams','StoreService','MerchantSettingsService', 'ImportProductService','SharedData','UtilsService','Definitions','PaidServiceManager','$window','PaidService', function($scope, $timeout, $routeParams, StoreService,MerchantSettingsService, ImportProductService, SharedData, UtilsService, Definitions, PaidServiceManager,$window, PaidService) {
        var vm = this;
        vm.store_id = $routeParams.store_id;
        vm.Store = {};
        vm.merchantPaidService = [];
        vm.Definitions = Definitions;
        vm.ImportDefaultOptions = {
            fulfilment_type: Definitions.Products.FormFields.FulfilmentTypes[0],
            status: Definitions.Products.FormFields.Status[1],
            web_store: Definitions.WebStores.web_stores[0],
            sync: 0
        };
        vm.importOptions = {}
        vm.groups = [];
        vm.eq_days = null;
        vm.external_merchant = null;
        vm.uploadedCsvData = {
            message: "",
            serverError: false,
            errors: [],
            success: []
        };
        vm.bulkUploadColumns = ImportProductService.getCompulsoryFields();
        var bulkUploadStandards = {
            BULK_UPDATE:{
                tag: 'bulk_update',
                name: 'Bulk Update',
                columnMap: vm.bulkUploadColumns,
                parser: function (item) {
                    var msg = [];

                    //Validations will come here
                    if (msg.length != 0) {
                        item.status = msg.join("\r\n");
                    }
                    return item;
                }
            }
        };
        vm.give_subscription = {
            action: Definitions.SubscriptionActions.DASH,
            paid_service_group_id : null,
            paid_service_id : null,
            amount:null,
            additional_info:null,
            comment:null,
            cycles:null
        };
        vm.register_subscription = {
            action:Definitions.SubscriptionActions.REGISTER,
            paid_service_id : null,
            paid_service_group_id : null,
            amount:'',
            payment_reference:null,
            payment_date: null,
            payment_description:null,
            comment:null,
            cycles:1
        };
        vm.selectedServicePaidServices = [];
        vm.can_waive_secrity_fee = UtilsService.Helpers().hasRole(Definitions.Roles.M_COMMERCE_ADMIN);
        vm.updateMerchantDetails = updateMerchantDetails;
        var store_update_fields = {
            store :['shop_name','classification_id','shop_description','title','street','firstname','lastname','landmark','email','city','social_number','mobile_number','kongapay_account_id']
        };
        vm.merchantUrl = '';

        vm.giveStoreFreeSubscription = giveStoreFreeSubscription;
        vm.registerSubscription= registerSubscription;
        vm.updateKpayAccess = updateKpayAccess;
        getGroups();
        vm.getGroupServices = getGroupServices;
        vm.error = '';
        vm.access_token = "";
        vm.merchant_preferred_location = {};
        StoreService.getPreferredPickUpLocation({merchant_id:vm.store_id}).then(function (response) {
            if(response.status == 'success') {
                if((response.data != null)){
                    vm.merchant_preferred_location.address = response.data.data['address'];
                    vm.merchant_preferred_location.name = response.data.data['name'];
                    vm.merchant_preferred_location.city = response.data.data['city'];
                    vm.merchant_preferred_location.is_active = response.data.data['active'];
                }

            }
        });

        $scope.$watch(function () {
            return vm.register_subscription.paid_service_id;
        }, function (newValue) {
           getCost(vm.register_subscription,newValue,vm.register_subscription.cycles);
        }, true);

        $scope.$watch(function () {
            return vm.give_subscription.cycles;
        }, function (newValue) {
            if(vm.give_subscription.paid_service_id){
                vm.eq_days = newValue * vm.selectedServicePaidServicesRefactored[vm.give_subscription.paid_service_id].duration;
                getCost(vm.give_subscription,vm.give_subscription.paid_service_id,newValue);
            }
        }, true);

        vm.waiveSecurityFee = function () {
            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                {title:"Confirmation",showDefaultButtons:false, buttons:[
                    {label:'Yes', class:'btn-danger',name:'proceed', onClick:function(param) {
                        PaidServiceManager.payService({
                            action:'dash',
                            store_id:vm.store_id,
                            service_id: Definitions.PaidService.M_COMMERCE_SERVICE
                        }).then(function (response) {
                            if(response.status == 'success') {
                                UtilsService.Alert().show("Security fee has been marked as paid for this merchant. Please wait...", {type:'success', autoClose:true, timeout:5000});
                                $timeout(function () {
                                    $window.location.reload();
                                }, 5000);
                            }else{
                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                            }
                        }, function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                        });

                    }},
                    {label :'No', class:'btn-primary',name: 'close', onClick: function () {
                        UtilsService.Modal().close();
                    }}
                ]});
        };

        vm.accessRequestToken = function(){
            UtilsService.Modal().show('views/modal-templates/access_request_token.html',
                {title:vm.Store.shop_name,showDefaultButtons:false, mscope: vm ,buttons:[
                    {label:'Access Store', class:'btn-danger',name:'proceed', onClick:function(param) {
                        UtilsService.getAccessTokenUrl(vm.access_token)
                            .then(function(response){
                                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                    vm.merchantUrl = response.data.url;
                                }else{
                                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:false, timeout:3000});
                                }
                            },function(){
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                            })
                    }},
                    {label :'Close', class:'btn-primary',name: 'close', onClick: function () {
                        UtilsService.Modal().close();
                    }}
                ]});
        };

        //alert($routeParams.page); // You can do a switch to know the page you are viewing. @tunbola
        StoreService.getStoreDetail({action:vm.store_id, embed:"verification,settings,paid_services,external_merchant", fields: "*, verification.*,settings.*,paid_services.*,external_merchant.*"}).then(function(response){
            if(response.status == 'success') {
                vm.Store = response.data;
                vm.external_merchant = response.data.external_merchant
                vm.qa_period = vm.Store.settings.filter(function (setting) {
                    return setting.setting_id === "13";
                })[0];
                if(vm.qa_period){
                    vm.qa_period = vm.qa_period.value.replace('|',' to ').replace(/T/g, ' ').replace(/Z/g, ' ');
                }
                SharedData.set(response.data, true);
                var len = response.data.paid_services.length;
                for(var i = 0; i < len; i++) {
                    vm.merchantPaidService.push(response.data.paid_services[i].paid_service_id);
                }
                SharedData.set(response.data);
            }else{
                if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                    UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                }
            }
        }, function (error) {
            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
        });

        function createUpdateObject(required_fields_array) {
            var updateObject = {};
            for(var i = 0; i < required_fields_array.length; i++) {
                if(vm.Store[required_fields_array[i]]) {
                    updateObject[required_fields_array[i]] = vm.Store[required_fields_array[i]];
                }
            }
            return updateObject;
        }


        function updateMerchantDetails() {
            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',{title:"Confirmation",showDefaultButtons:true, buttons:[
                {label:'Yes',class:'btn_default',name:'proceed',onClick:function (params) {
                    UtilsService.Modal().close();
                     var update = createUpdateObject(store_update_fields.store);
                     update.store_id = vm.Store.merchant_id;
                     update.updated_by = ShqAdmin.profile.email;
                     for(var key in update) {
                         if(!update[key] || update[key].trim() == ''){
                             delete update[key];
                         }
                     }
                    MerchantSettingsService.updateStoreDetails(update).then(function (response) {
                        if(response.status == 'success') {
                            UtilsService.Alert().show('Merchant Updated succesfully', {type:'success', autoClose:true, timeout:1000});
                            $timeout(function () {
                                $window.location.reload(true);
                            },1100);

                        } else{
                            if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                                UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                            }else{
                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                            }
                        }
                    }, function (error) {
                        UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                    })
                }}
            ]})
        }

        function giveStoreFreeSubscription() {
            var valid_obj;
            UtilsService.Modal().show('views/modal-templates/give_free_subscription.html',
                {title:"Give Store  Subscription",
                    showDefaultButtons:true,
                    mscope:vm,
                    buttons:[
                    {label:'Proceed', class:'btn-danger',name:'proceed', onClick:function(param) {
                        if(vm.give_subscription.paid_service_id) {
                           // vm.give_subscription.amount = vm.selectedServicePaidServicesRefactored[vm.give_subscription.paid_service_id].amount;
                             valid_obj = valid(vm.give_subscription);
                        }
                        if(valid_obj) {
                            vm.give_subscription.paid_service = [];
                            vm.give_subscription.paid_service.push({paid_service_id:vm.give_subscription.paid_service_id,cycles:vm.give_subscription.cycles});
                            delete vm.give_subscription.paid_service_id ;
                            delete vm.give_subscription.paid_service_group_id;
                            delete vm.give_subscription.cycles;
                            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                                {title:"Confirmation",showDefaultButtons:true, buttons:[
                                    {label:'Yes', class:'btn-danger',name:'continue', onClick:function(param) {
                                        UtilsService.Modal().close();
                                        vm.give_subscription.merchant_id = vm.store_id;
                                        PaidService.subscriptionActions(vm.give_subscription).then(function (response) {
                                            if(response.status == 'success') {
                                                UtilsService.Alert().show("Subscription given to merchant successfully", {type:'success', autoClose:true, timeout:1000});
                                                $timeout(function () {
                                                    $window.location.reload();
                                                }, 1500);
                                            }else{
                                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                                            }
                                        }, function (error) {
                                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                                        });

                                    }}
                                ]});
                        }else{
                            vm.error = 'Please fill in  all required fields';
                        }

                    }}
                ]});
        }

        function getGroups() {
            PaidService.getGroups().then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.groups = response.data.list;
                    if(vm.selected_id == null && vm.groups.length > 0) {
                        vm.selected_id = vm.groups[0].id;
                    }
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }

            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
            });

        }

        function refactor(arr) {
            var new_arr = [];
            for(var i = 0; i < arr.length; i++) {
                new_arr[arr[i].id] = arr[i];
            }
            return new_arr;
        }


        function valid(obj) {
            for(var key in obj) {
                if (!obj[key] || obj[key].toString().trim() == '' || obj[key].length < 1) {
                    return false;
                }

            }
            return true;
        }

        function getGroupServices(group_id) {
            PaidService.getGroupDetail({identifier: group_id}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.selectedServicePaidServices = typeof response.data.paid_services != 'undefined' ? response.data.paid_services : [];
                    vm.selectedServicePaidServicesRefactored = refactor(vm.selectedServicePaidServices);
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

        function getCost(object,plan_id,cycles) {
            PaidService.getPaidServiceCost({merchant_id:vm.store_id,data:[{"paid_service_id": plan_id,"cycles":cycles}]}).then(function (response) {
               if(response.status == 'success' && response.data.paid_service_costs[plan_id]){
                  object.amount = response.data.paid_service_costs[plan_id].actual.toString();
               } else{

               }
            });
        }

        function updateKpayAccess(status) {
            var merchant_ids = [vm.store_id];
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

        function registerSubscription() {
            var valid_obj;
            UtilsService.Modal().show('views/modal-templates/register_subscription.html',
                {title:"Register Subscription Payment",
                    showDefaultButtons:true,
                    mscope:vm,
                    buttons:[
                    {label:'Proceed', class:'btn-danger',name:'proceed', onClick:function(param2) {
                        if(vm.register_subscription.paid_service_id) {
                            valid_obj =  valid(vm.register_subscription);
                        }
                        if(valid_obj) {
                            vm.register_subscription.paid_service = [];
                            vm.register_subscription.paid_service.push({paid_service_id:vm.register_subscription.paid_service_id});
                            delete vm.register_subscription.paid_service_group_id;
                        UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                            {title:"Confirmation",
                                showDefaultButtons:true,
                                register_subscription:vm.register_subscription,
                                buttons:[
                                {label:'Yes', class:'btn-danger',name:'continue', onClick:function(param) {
                                    UtilsService.Modal().close();
                                    UtilsService.loader().show();
                                    vm.register_subscription.merchant_id = vm.store_id;
                                    if(Math.sign(vm.register_subscription.amount) == -1){
                                        vm.register_subscription.action = Definitions.SubscriptionActions.FREE;
                                        vm.register_subscription.payment_description = 'The merchant paid the sum of '+vm.selectedServicePaidServicesRefactored[vm.register_subscription.paid_service_id].amount +' to the bank with the Teller number ' +  vm.register_subscription.payment_reference ;
                                        delete  vm.register_subscription.payment_reference;
                                        delete  vm.register_subscription.payment_date;
                                        delete vm.register_subscription.paid_service_id ;
                                        PaidService.subscriptionActions(vm.register_subscription).then(function (response) {
                                            UtilsService.loader().hide();
                                            if(response.status == 'success') {
                                                UtilsService.Alert().show("Subscription registered successfully", {type:'success', autoClose:true, timeout:1000});
                                                $timeout(function () {
                                                    $window.location.reload();
                                                }, 1500);
                                            }else{
                                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                                            }
                                        }, function (error) {
                                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                                        });

                                    }else{
                                        delete vm.register_subscription.paid_service_id ;
                                        PaidService.subscriptionActions(vm.register_subscription).then(function (response) {
                                            if(response.status == 'success') {
                                                UtilsService.Alert().show("Subscription registered successfully", {type:'success', autoClose:true, timeout:1000});
                                                $timeout(function () {
                                                    $window.location.reload();
                                                }, 1500);
                                            }else{
                                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                                            }
                                        }, function (error) {
                                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                                        });
                                    }
                                }}
                            ]});
                        }else{
                            vm.error = 'Please fill in  all required fields';
                        }

                    }}
                ]});
        }

        vm.bulkProductCreate = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_product_update.html", {
                title: 'Bulk Product Importation',
                mscope: vm,
                showDefaultButtons: true,
                buttons: [{
                    name: 'reset',
                    label: 'Reset',
                    onClick: function () {
                        resetUploader();
                    }
                }, {
                    name: 'proceed',
                    label: 'Proceed',
                    onClick: function () {
                        doBulkProductCreate(vm.uploadedCsvData.success);
                    }
                }]
            });

        }

        vm.downloadCsv = function (type) {
            var csvContent = '';
            var csvName = '';
            if (type == "sample") {
                var data = [];
                csvName = 'product_update_sample.csv';
                data.push(vm.bulkUploadColumns);
                data.forEach(function (infoArray, index) {
                    var dataString = infoArray.join(',');
                    csvContent += index < data.length ? dataString + '\n' : dataString;
                });
            }else if(type == "error") {
                csvName = 'uploaded_products_error.csv';
                csvContent = Papa.unparse(vm.uploadedCsvData.errors)
            }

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

        vm.onCSVReady = function (data, error) {
            vm.uploadedSkus = [];
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            var possible_cols = null;
            for(var d in bulkUploadStandards) {
                possible_cols = bulkUploadStandards[d];
                if(possible_cols != null) {
                    vm.csvParsed = true;
                    vm.uploadedCsvData.message = "";
                    var dataArray = data.data;
                    var invalidData = [];
                    for(var i = 0; i < dataArray.length; i++) {
                        var item = bulkUploadStandards[d].parser(dataArray[i]);
                        if(typeof item.status != "undefined") {
                            invalidData.push(item);
                        }
                    }
                    vm.csvParsed = true;
                    if (invalidData.length != 0) {
                        vm.uploadedCsvData.errors = invalidData;
                        vm.uploadedCsvData.message = "The file uploaded had error(s) kindly fix and re-upload";
                    }else {
                        vm.uploadedCsvData.success = dataArray;
                    }
                }else{
                    vm.csvParsed = true;
                    vm.uploadedCsvData.message = "Error in File: The CSV must contain only " + vm.bulkUploadColumns.length + " columns. (" + vm.bulkUploadColumns.join(" | ") + " )";
                }
            }

        };

        function doBulkProductCreate (data,type) {
            var request = '';
            if(data.length > 0) {
                vm.importOptions.fulfilment_type = vm.ImportDefaultOptions.fulfilment_type.name;
                vm.importOptions.status = vm.ImportDefaultOptions.status.name;
                vm.importOptions.web_store_id = vm.ImportDefaultOptions.web_store.id;
                vm.importOptions.sync = vm.ImportDefaultOptions.sync ? 1 : 0;

                var payload = {products: data, merchant_id: vm.store_id, options: vm.importOptions};

                request = ImportProductService.doBulkUpdate(payload);

                vm.sendProductUpdateBatchedFiles = function (batchFileToUpload) {
                    request.then(function (response) {
                        UtilsService.batchFileSentCounter++;
                        if(UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)){
                            if (UtilsService.batchedTaskErrorsCount === 0){
                                UtilsService.batchFileSentCounter = 0;
                                UtilsService.Modal().close();
                                UtilsService.finishBatchTask();
                                UtilsService.loader().hide();
                                UtilsService.Alert().show("Product updates done successfully... Refreshing...", {
                                    type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                        // $window.location.reload();
                                    }
                                });
                            }else{

                                if(response.data.length > 0)
                                    UtilsService.batchedTaskErrorsCount++;
                                UtilsService.batchFileSentCounter = 0;
                                UtilsService.Modal().close();
                                UtilsService.finishBatchTask();
                                UtilsService.loader().hide();
                                UtilsService.Alert().show("The file uploaded had error(s) kindly fix and re-upload", {
                                    type: 'danger', autoClose: true, timeout: 3000
                                });

                            }
                        }else{
                            UtilsService.Alert().show("Error occurred while processing a batch.", {type:'danger', autoClose:true, timeout:3000});
                        }
                    },function (error) {
                        UtilsService.Alert().show(Definitions.NetworkError, {
                            type: 'danger',
                            autoClose: true,
                            timeout: 3000
                        });
                    });
                };

                UtilsService.loader().show();
                UtilsService.initializeBatchTask(vm.sendProductUpdateBatchedFiles, data);
            }else {
                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
            }

        }


        function resetUploader() {

            vm.checkedProducts = {};
            vm.csvParsed = false;
            vm.uploadedCsvData = {
                message: "",
                serverError: false,
                errors: [],
                success: []
            };
        }

    }]);

}();