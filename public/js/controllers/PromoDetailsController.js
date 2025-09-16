/**
 * Created by martins.olajide on 7/27/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('PromoDetailsController', ['$scope','$timeout','$location','UtilsService','PromoService', '$routeParams', 'Definitions',
        function($scope,$timeout,$location,UtilsService,PromoService, $routeParams, Definitions) {
            var vm = this;


            vm.is_active = false;
            vm.promo_id = typeof $routeParams.promo_id != 'undefined' ? $routeParams.promo_id : null;
            vm.promo = {};
            vm.promoProducts = [];
            vm.prompt_message = '';
            vm.all_checked = false;
            vm.pagination = {};
            vm.uploadedProducts = [];
            vm.checkedPromos = {};
            vm.entity_id = vm.promo_id = typeof $routeParams.promo_id != 'undefined' ? $routeParams.promo_id : null;
            vm.uploadedCsvData = {
                message: "",
                serverError: false,
                errors: [],
                success: []
            };
            vm.param_filter = {
                count: 20
            };
            var filter_params = {
                count: vm.param_filter.count
            };
            vm.bulkUploadColumn = [];
            var bulkUploadStandards = {
                PROMO_MERCHANT_UPDATE:{
                    tag: 'promo_update',
                    name: 'Promo Product Update',
                    columnMap: ['sku','price','special_price','qty'],
                    parser: function (item) {
                        vm.uploadedProducts.push(item.sku);
                        return item;
                    }
                },
                PROMO_DELETE_RESET:{
                    tag: 'promo_update',
                    name: 'Delete/Reset Promo Products',
                    columnMap: ['sku'],
                    parser: function (item) {
                        vm.uploadedProducts.push(item.sku);
                        return item;
                    }
                }
            };
            vm.bulkAddProducts = bulkAddProducts;
            vm.deleteResetProducts = deleteResetProducts;
            vm.getPromo = getAPromo;
            vm.nextPage = function(page) { goToNext(page); };
            vm.friendlyStatus = friendlyStatus;
            vm.changePageSize = function (value) {
                vm.param_filter.count = value;
                loadPromoProducts(vm.param_filter);
            };
            function goToNext(page) {
                vm.param_filter.page = page;
                loadPromoProducts(vm.param_filter);
            }
            $timeout(function(){
                loadPromoProducts(filter_params);
                getAPromo(vm.promo_id);
            }, 10);

            function bulkAddProducts(type) {
                vm.bulkUploadColumn = ['sku'];
                UtilsService.Modal().show("views/modal-templates/bulk_promo_product_update.html", {
                    title:"Bulk Add Products",
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons:[{
                        name:'proceed',
                        label:'Proceed',
                        onClick:function() {
                            publishUpdate(vm.uploadedCsvData.success, type);
                        }
                    }]
                });
            }

            function deleteResetProducts(type) {
                vm.bulkUploadColumn = ['sku','price','special_price','qty'];
                var title;
                switch (type){
                    case 'delete':
                        title = 'Delete Products';
                        break;
                    case 'reset':
                        title = 'Reset Products';
                        break;
                    case 'unlist' :
                        title = 'UnList Products';
                        break;
                }

                UtilsService.Modal().show("views/modal-templates/delete_promo_products.html", {
                    title:title,
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons:[{
                        name:'proceed',
                        label:'Proceed',
                        onClick:function() {
                            delete_reset_confirmation(type);
                        }
                    }]
                });
            }

            function delete_reset_confirmation(type) {
                var msg;
                var title;
                var request;
                var label;
                switch (type){
                    case 'delete':
                        msg = 'Are you sure you want to delete the uploaded products?';
                        title = 'Delete Products';
                        request = PromoService.deletePromoProducts;
                        label = 'Delete';
                        break;
                    case 'reset':
                        msg = 'Are you sure you want to reset the products of this promo?';
                        title = 'Reset Products';
                        request = PromoService.resetPromoProducts;
                        label = 'Reset';
                        break;
                    case 'unlist' :
                        msg = 'Are you sure you want to unlist the products of this promo?';
                        title = 'Remove Products';
                        request = PromoService.unlistPromoProducts;
                        label = 'Unlist';
                        break;
                }

                vm.prompt_message =  msg;
                UtilsService.Modal().show("views/modal-templates/delete_reset_promo_product_confirmation.html", {
                    title:title,
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons:[{
                        name:label,
                        label:label,
                        onClick:function() {
                            delete_reset_products(vm.uploadedCsvData.success, request, type);
                        }
                    }]
                });
            }

            vm.onCSVReady = function (data, error) {
                vm.uploadedProducts = [];
                var col_count = UtilsService.CsvProcessor().detectColCount(data);
                var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
                var possible_cols = null;
                for(var d in bulkUploadStandards) {
                    if(bulkUploadStandards[d].columnMap.length == col_count) {
                        var map = bulkUploadStandards[d].columnMap.slice();
                        var t = UtilsService.CsvProcessor().isArrayDiff(data_headers, map);
                        if(!t) {
                            possible_cols = bulkUploadStandards[d];
                        }else{
                            possible_cols = null;
                        }
                    }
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
                        vm.uploadedCsvData.message = "Error in File: The CSV must contain only " + vm.bulkUploadColumn.length + " columns. (" + vm.bulkUploadColumn.join(" | ") + " )";
                    }
                }
            };

            function delete_reset_products(data, request, type) {
                if(data.length > 0) {
                    var param={};
                    var payload = [];
                    data.filter(function(data){
                        payload.push(data.sku);
                    });
                    param.sku_list = payload;
                    param.promo_id = vm.promo_id;

                    if(type && type === 'unlist'){
                        param.status = 0;
                    }

                    request(param).then(function (response) {
                        if (response.status == Definitions.NetworkStatus.SUCCESS) {
                                UtilsService.Modal().close();
                                UtilsService.Alert().show("Promo Products were successfully updated.", {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 3000
                                });
                                $timeout(function () {location.reload(true);}, 2000);
                        } else {
                            vm.uploadedCsvData.serverError = true;
                            vm.uploadedCsvData.message = response.message;
                            UtilsService.Modal().close();
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                            $timeout(function () {location.reload(true);}, 3000);
                        }
                    }, function () {
                        vm.uploadedCsvData.serverError = true;
                        vm.uploadedCsvData.message = response.message.message;
                    });
                }
            }

            function publishUpdate (data, type) {
                var request;
                if(data.length > 0) {
                    var param={};
                    var payload = [];
                    data.filter(function(data){
                        payload.push(data);
                    });
                    param.data = payload;
                    param.promo_id = vm.promo_id;

                    if(type == 'reviewed'){
                        request = PromoService.updateReviewedPromoProducts(param);
                    }else{
                        request = PromoService.updatePromoProducts(param);
                    }

                    request.then(function (response) {
                        if (response.status == Definitions.NetworkStatus.SUCCESS) {
                            if(response.data.length == 0){
                                UtilsService.Modal().close();
                                UtilsService.Alert().show("Products were successfully uploaded.", {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 3000
                                });
                                $timeout(function () {location.reload(true);}, 2000);
                            }else{
                                var errors = 'The following errors occurred:';
                                for(var i =0; i<response.data.length;i++){
                                    var x = '\n SKU - ' +response.data[i].data.sku + ': ' + response.data[i].message + ', ';
                                    errors += x;
                                }
                                UtilsService.Modal().close();
                                UtilsService.Alert().show(errors, {type:'danger', autoClose:true, timeout:40000});
                                $timeout(function () {location.reload(true);}, 10000);
                            }

                        } else {
                            vm.uploadedCsvData.serverError = true;
                            vm.uploadedCsvData.message = response.message.message;
                        }

                    }, function () {
                        vm.uploadedCsvData.serverError = true;
                        vm.uploadedCsvData.message = response.message.message;
                    });
                }
            }

            function loadPromoProducts(param) {
                param.promo_id = vm.entity_id;
                PromoService.getPromoProducts(param).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS){
                        if(response.data.list.length > 0){
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.promoProducts.push(response.data.list[i]);
                            }
                        }
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        vm.all_checked = 0;
                    }
                })
            }

            function getAPromo(promo_id) {
                var param = {promo_id:promo_id};
                param.promo_id = vm.entity_id;
                PromoService.getAPromo(param).then(function (response) {
                    if(response.status == Definitions.NetworkStatus.SUCCESS){
                        vm.promo = response.data;
                    }
                })
            }

            /**
             * Make Product Promo status Human readable
             * @param status
             * @returns {*}
             */
            function friendlyStatus(status) {
                switch (status){
                    case '0':
                        return 'Product UnListed';
                    case '1':
                        return 'Product Listed';
                }
            }

        }]);

}();