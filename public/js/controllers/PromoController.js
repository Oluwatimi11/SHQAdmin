/**
 * Created by martins.olajide on 7/27/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('PromoController', ['$scope','$timeout','$location','UtilsService','PromoService', '$window','Definitions',
        function($scope,$timeout,$location,UtilsService,PromoService, $window, Definitions) {
            var vm = this;
            vm.promo_name = '';
            vm.enable_disable_value = 0;
            vm.freeze_unfreeze_value = 0;
            vm.listing_start_placeholder = 'From:';
            vm.listing_end_placeholder = 'To:';
            vm.sales_start_placeholder = 'From:';
            vm.sales_end_placeholder = 'To:';
            vm.listing_start = null;
            vm.listing_end = null;
            vm.sales_start = null;
            vm.sales_end = null;
            vm.is_active = 0;
            vm.promos = [];
            vm.promo_merchants = [];
            vm.all_checked = false;
            vm.pagination = {};
            vm.pagination2 = {};
            vm.uploadedMerchantIds = [];
            vm.checkedPromos = {};
            vm.prompt_message = '';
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
            vm.bulkUploadColumn = ['merchant_name','merchant_id'];
            var bulkUploadStandards = {
                PROMO_MERCHANT_UPDATE:{
                    tag: 'promo_update',
                    name: 'Promo Merchant Update',
                    columnMap: vm.bulkUploadColumn,
                    parser: function (item) {
                        var msg = [];

                        // Duplicate Validation
                        if (vm.uploadedMerchantIds.indexOf(item.merchant_id) != -1) {
                            msg.push("Duplicate Merchant IDs");
                        }
                        if (msg.length != 0) {
                            item.status = msg.join("\r\n");
                        }

                        vm.uploadedMerchantIds.push(item.merchant_id);
                        return item;
                    }
                }
            };
            vm.createPromo = createPromo;
            vm.viewPromo = viewPromo;
            vm.toggle = toggle;
            vm.activePromo = activePromo;
            vm.nextPage = function(page) { goToNext(page); };
            vm.changePageSize = function (value, source) {
                vm.param_filter.count = value;
                if(source == 'merchant_page'){
                    viewPromoMerchants(vm.param_filter)
                }else{
                    loadPromos(vm.param_filter);
                }
            };
            function goToNext(page, source) {
                vm.param_filter.page = page;
                if(source == 'merchant_page'){
                    viewPromoMerchants(vm.param_filter);
                }else {
                    loadPromos(vm.param_filter);
                }
            }

            $timeout(function(){
                loadPromos(filter_params);
                viewPromoMerchants(vm.param_filter);
            }, 10);


            function createPromo() {
                var params = {};
                UtilsService.Modal().show('views/modal-templates/create_promo.html', {
                    title: 'Create Promo',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: 'Create Promo',
                        name: 'proceed',
                        onClick: function () {
                            UtilsService.Modal().close();
                            params.name = vm.promo_name;
                            params.start_date = formatDate(vm.sales_start);
                            params.end_date = formatDate(vm.sales_end);
                            params.listing_start_date = formatDate(vm.listing_start);
                            params.listing_end_date = formatDate(vm.listing_end);
                            params.status = vm.is_active;
                            PromoService.createPromo(params).then(function (response) {
                                if(response.status == Definitions.NetworkStatus.SUCCESS){
                                    UtilsService.Alert().show(vm.promo_name+" Promo Created successfully.", {type:'success', autoClose:true, timeout:3000});
                                    $timeout(function () {$window.location.reload();}, 2000);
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

            vm.bulkAddMerchants = function () {
                UtilsService.Modal().show("views/modal-templates/bulk_promo_merchant_update.html", {
                    title:"Bulk Merchant Update for Promotion",
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons:[{
                        name:'proceed',
                        label:'Proceed',
                        onClick:function() {
                            publishUpdate(vm.uploadedCsvData.success);
                        }
                    }]
                });
            };

            vm.onCSVReady = function (data, error) {
                vm.uploadedMerchantIds = [];
                var col_count = UtilsService.CsvProcessor().detectColCount(data);
                var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
                var possible_cols = null;
                for(var d in bulkUploadStandards) {
                    if(vm.bulkUploadColumn.length == col_count) {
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

            function publishUpdate (data) {
                var param={};

                if(data.length > 0) {
                    var payload = [];
                    data.filter(function(data){
                        payload.push(data.merchant_id);
                    });
                    UtilsService.loader().show();
                    param.enable = 1;
                    param.list = payload;

                    PromoService.listMerchants(param).then(function (response) {
                        UtilsService.loader().hide();
                        if (response.status == Definitions.NetworkStatus.SUCCESS) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Uploaded merchants were successfully listed.", {
                                type: 'success',
                                autoClose: true,
                                timeout: 3000
                            });
                            $timeout(function () {$window.location.reload();}, 2000);
                        } else {
                            vm.uploadedCsvData.serverError = true;
                            vm.uploadedCsvData.message = response.message.message;
                        }

                    }, function () {
                        UtilsService.loader().hide();
                        vm.uploadedCsvData.serverError = true;
                        vm.uploadedCsvData.message = response.message.message;
                    });
                }
            }

            function loadPromos(param) {
                PromoService.getAllPromos(param).then(function (response) {
                    if(response.status == 'success'){
                        if(response.data.list.length > 0){
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.promos.push(response.data.list[i]);
                            }
                        }
                        vm.pagination.paging = response.data.paging;
                        vm.pagination.count = response.data.count;
                        vm.pagination.total_count = response.data.total_count;
                        vm.all_checked = 0;
                    }
                })
            }

            function viewPromo(promo) {
                vm.promo_name = promo.name;
                vm.listing_start = promo.listing_start_date;
                vm.listing_end = promo.listing_end_date;
                vm.sales_start = promo.start_date;
                vm.sales_end = promo.end_date;
                vm.entity_id = promo.entity_id;
                UtilsService.Modal().show('views/modal-templates/edit_promo.html', {
                    title: 'Edit Promo',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: 'Save',
                        name: 'Edit Promo',
                        onClick: function () {
                            UtilsService.Modal().close();
                            var params  = {};
                            params.name = vm.promo_name;
                            params.start_date = formatDate(vm.sales_start);
                            params.end_date = formatDate(vm.sales_end);
                            params.listing_start_date = formatDate(vm.listing_start);
                            params.listing_end_date = formatDate(vm.listing_end);
                            params.entity_id = vm.entity_id;
                            /**
                             * For now, don't send the status of a promo when editing
                             * because it'll screw stuff up
                             * if the promo is already in status running and you send status active, kaboom
                             */
                            //params.status = promo.status;
                            PromoService.updatePromoById(params).then(function (response) {
                                if(response.status == Definitions.NetworkStatus.SUCCESS){
                                    UtilsService.Alert().show(vm.promo_name+" Promo successfully Updated.", {type:'success', autoClose:true, timeout:3000});
                                    $timeout(function () {$window.location.reload();}, 2000
                                    );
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
                    },{
                        label: 'End Promo',
                        name: 'End Promo',
                        onClick: function () {
                            UtilsService.Modal().show("views/modal-templates/end_promo_confirmation.html", {
                                title: 'End Promo',
                                mscope:vm,
                                showDefaultButtons:true,
                                buttons:[{
                                    name: 'Proceed',
                                    label: 'Proceed',
                                    onClick:function() {
                                        UtilsService.Modal().close();
                                        var params  = {};
                                        params.name = vm.promo_name;
                                        params.start_date = vm.sales_start;
                                        params.end_date = vm.sales_end;
                                        params.listing_start_date = vm.listing_start;
                                        params.listing_end_date = vm.listing_end;
                                        params.entity_id = vm.entity_id;
                                        params.status = promo.status;
                                        params.end_promo = 1;
                                        PromoService.updatePromoById(params).then(function (response) {
                                            if(response.status == Definitions.NetworkStatus.SUCCESS){
                                                UtilsService.Alert().show(vm.promo_name+" Promo successfully Updated.", {type:'success', autoClose:true, timeout:3000});
                                                $timeout(function () {location.reload(true);}, 2000
                                                );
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
                    }]
                });
            }

            function toggle(promo, field, index) {
                var promt_view = '';
                switch (field){
                    case 'status':
                        vm.promos[index].status = promo;
                        if(promo == 0){
                            vm.prompt_message = 'Are you sure you want to disable this promo? Disabling this promo will end the promo!';
                        }
                        else{
                            vm.prompt_message = 'Are you sure you want to enable this promo? Enabling this promo will disabled every other active promo!';
                        }
                        promt_view = 'views/modal-templates/promo_enable_prompt.html';
                        break;
                    case 'on_freeze':
                        vm.promos[index].on_freeze = promo;
                        if(promo == 0){
                            vm.prompt_message = 'Are you sure you want to UnFreeze this promo? UnFreezing this promo will allow product listings for this promo!';
                        }
                        else {
                            vm.prompt_message = 'Are you sure you want to Freeze this promo? Freezing this promo will block all product listings for this promo!';
                        }
                        promt_view = 'views/modal-templates/promo_enable_prompt.html';
                        break;
                }
                UtilsService.Modal().show(promt_view, {
                    title: 'Edit Promo',
                    showDefaultButtons: true,
                    mscope: vm,
                    buttons: [{
                        label: 'Yes',
                        name: 'Yes',
                        onClick: function () {
                            UtilsService.Modal().close();
                            var param = {};
                            param.entity_id = vm.promos[index].entity_id;
                            if (field == 'status'){
                                param.status = vm.promos[index].status;
                            }else if (field == 'on_freeze'){
                                param.status = vm.promos[index].status;
                                param.on_freeze = vm.promos[index].on_freeze;
                            }else{
                                return;
                            }

                            PromoService.updatePromoById(param).then(function (response) {
                                if(response.status == Definitions.NetworkStatus.SUCCESS){
                                    UtilsService.Alert().show(vm.promo_name+" Promo successfully Updated.", {type:'success', autoClose:true, timeout:3000});
                                    $timeout(function () {$window.location.reload();}, 3000);
                                }else{
                                    $timeout(function () {$window.location.reload();}, 3000);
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

            function viewPromoMerchants(param){
                PromoService.getActivePromoMerchants(param).then(function (response) {
                    if(response.status == 'success'){
                        if(response.data.list.length > 0){
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.promo_merchants.push(response.data.list[i]);
                            }
                        }
                        vm.pagination2.paging = response.data.paging;
                        vm.pagination2.count = response.data.count;
                        vm.pagination2.total_count = response.data.total_count;
                        vm.all_checked = 0;
                    }
                });
            }

            function activePromo() {
                $location.path('/promo/active-promo');
            }

            function formatDate(date) {
                date = new Date(date);
                var month = (date.getMonth()+1<10) ? '0'+(date.getMonth()+1) : (date.getMonth()+1);
                var year = date.getFullYear();
                var day = (date.getDate()<10) ? '0'+date.getDate():date.getDate();
                var time = ((date.getHours()<10) ? '0'+date.getHours() : date.getHours()) + ':' + ((date.getMinutes()<10) ? '0'+date.getMinutes() : date.getMinutes()) + ':' + ((date.getSeconds()<10) ? '0'+date.getSeconds() : date.getSeconds());
                return (year+ '-' + month + '-' + day + ' ' + time);
            }

        }]);

}();