/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('ProductController', ['$scope', 'ProductService','ProductSettingsService', '$timeout', 'UtilsService','Definitions', '$location','ProductCache', '$window', 'ProductReviewService', '$routeParams', '$rootScope', function($scope, ProductService, ProductSettingsService,$timeout, UtilsService, Definitions, $location, ProductCache, $window, ProductReviewService, $routeParams, $rootScope) {
        var vm = this;
        vm.query = {};
        vm.products = [];
        vm.product_images = [];
        vm.showFilters = false;
        const ASSIGNED_PRODUCTS = false;
        const ALL_PRODUCTS = true;
        const FLAG_TYPE = 2;
        const NUMBER_TYPE = 3;
        const STRING_TYPE = 4;
        const ENABLED_SETTING = 1;
        const DISABLED_SETTING = 0;
        vm.page_status = ASSIGNED_PRODUCTS;
        vm.toggleProducts = toggleProducts;
        vm.checkedProducts = {};
        vm.uploadedCsvData = {
            message: "",
            serverError: false,
            errors: [],
            success: []
        };
        vm.uploadedSkus = [];
        vm.productsUpdateType = {
            qty: false, price:false, special_price: false
        };
        vm.fulfillment_type = Definitions.Products.FulfilmentTypes;
        vm.bulkUploadColumn = ['sku'];
        vm.bulkSettingsUploadColumn =['sku', 'value'];
        vm.bulk_settings_data = null;
        vm.selectedAction = null;

        vm.bulkReject = bulkReject;
        var bulkUploadStandards = {
            QTY_UPDATE:{
                tag: 'qty_update',
                name: 'Quantity Update',
                columnMap: vm.bulkUploadColumn,
                parser: function (item) {
                    var msg = [];

                    // Duplicate Validation
                    if (vm.uploadedSkus.indexOf(item.sku) != -1)
                        msg.push("Duplicate SKU");

                    // Quantity Validation
                    if (vm.bulkUploadColumn.indexOf("qty") != -1) {
                        var quantity = parseInt(item.qty);
                        if (isNaN(quantity) || quantity < 0)
                            msg.push("Quantity must be a number and must be 0 or above");
                    }

                    // Price Validation
                    if (vm.bulkUploadColumn.indexOf("price") != -1) {
                        var price = parseFloat(item.price);
                        if (isNaN(price) || price <= 0)
                            msg.push("Price must be a number and must be 0 or above");
                    }

                    // Special Price Validation
                    if (vm.bulkUploadColumn.indexOf("special_price") != -1) {
                        var specialPrice = parseFloat(item.special_price);
                        if (isNaN(specialPrice) || specialPrice < 0 )
                            msg.push("Special Price must be a number and must not be less than 0");
                    }

                    if (msg.length != 0) {
                        item.status = msg.join("\r\n");
                    }

                    vm.uploadedSkus.push(item.sku);
                    return item;
                }
            },
            BULK_REJECT : {
                tag: 'product_reject',
                name: 'BULK Product REJECT',
                columnMap: ['product_id','reasons','comment'],
                parser: function (item) {
                    vm.uploadedSkus.push(item.sku);
                    return item;
                }
            }
        };
        vm.check_length = 0;
        vm.csvParsed = false;
        vm.all_checked = false;
        vm.errorMessage = "";
        vm.pagination = {};
        vm.product_type = Definitions.Products.Types;
        vm.product_type_id = Definitions.Products.TypesId;
        vm.webstore = {
            BaseWebStore : Definitions.WebStores.web_stores[0].id,
            GroceriesWebStore : Definitions.WebStores.web_stores[1].id
        };
        vm.onFilterClick = onFilterClick;
        vm.param_filter = {
            count: 20
        };
        vm.custom_fields = [];
        vm.commission_selected_Action = '';
        vm.search_params = $location.search();
        var view_param = {};
        vm.settings_in_product = [];
        vm.all_product_settings = [];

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
            filter_params.filters = JSON.stringify([{fields:'is_configurable', value: '0'},{field:'created_at', value: ">= " + view_param.from_date},{field:'created_at', value: "<= " + view_param.to_date}]);
        }

        //Let the thread rest before making a call
        $timeout(function(){
            loadProducts(filter_params);
            loadAllProductSettings();
        }, 10);

        vm.nextPage = function(page) { goToNext(page); };
        vm.changePageSize = function (value) {
            vm.param_filter.count = value;
            vm.param_filter.custom_fields = vm.custom_fields;
            loadProducts(vm.param_filter);
        };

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

        vm.bulkUpdateType = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_product_update_type.html", {
                title:"Bulk Products Update",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function() {
                        for (var key in vm.productsUpdateType) {
                            if (vm.productsUpdateType[key]) {
                                vm.bulkUploadColumn.push(key);
                            }
                        }
                        if (vm.bulkUploadColumn.length > 1){
                            vm.bulkUpdate();
                        }
                    }
                }]
            });
        };

        vm.bulkUpdate = function () {
            UtilsService.Modal().show("views/modal-templates/bulk_product_update.html", {
                title:"Bulk Products Update",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'back',
                    label:'back',
                    onClick:function() {
                        resetUploader();
                        vm.bulkUpdateType();
                    }
                },{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function() {
                        publishUpdate(vm.uploadedCsvData.success);
                    }
                }]
            });
        };

        vm.bulkSettings = function (setting) {
            UtilsService.Modal().show("views/modal-templates/bulk_product_setting.html", {
                title: setting.label+" Settings Update",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function(param) {

                        if(vm.bulk_settings_data == null) {
                            UtilsService.Modal().close();
                            UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: merchant_id", {type:'danger', autoClose:true, timeout:5000});
                            return;
                        }
                        var params = {};
                        params.setting_id = parseInt(setting.entity_id);
                        vm.bulk_settings_data.data.forEach (function(item) {
                            item.sku = parseInt(item.sku);
                            item.value = parseInt(item.value);
                        });
                        var flagValue = vm.bulk_settings_data.data.some(flagValueFn.bind(null,setting));
                        var nanValue = vm.bulk_settings_data.data.some(nanValueFn.bind(null,setting));
                        if(flagValue){
                            UtilsService.Alert().show("Value for this setting should be either 0 or 1", {type: 'danger', autoClose: true, timeout: 5000});
                            return;
                        }
                        if(nanValue){
                            UtilsService.Alert().show("Value must be a number", {type: 'danger', autoClose: true, timeout: 5000});
                            return;
                        }
                        params.products = vm.bulk_settings_data.data;
                        params.status = parseInt(vm.selectedAction);
                        if (params.status == null || param.status == ''){
                           param.status = ENABLED_SETTING;
                        }
                        ProductService.bulkSettingsUpdate(params).then(function(response) {
                            UtilsService.Modal().close();
                            vm.bulk_settings_data = null;
                            vm.selectedAction = null;
                            if(response.status == 'success'){
                                UtilsService.Alert().show("Product Setting Updated successfully", {type:'success', autoClose:true, timeout:5000}); 
                            }
                            else {
                                UtilsService.Alert().show("Something went wrong, Please retry later", {type: 'danger', autoClose: true, timeout: 5000});
                            }
                        });
                    }
                }]
            });
        };

        function flagValueFn(setting,element,value,arr) {
            return (setting.value_type == FLAG_TYPE && (element.value < 0 || element.value > 1));
        }
        function nanValueFn(setting,element,value,arr){
            return (setting.value_type == NUMBER_TYPE && isNaN(element.value));
        }
        vm.onCSVReady = function (data, error) {
            vm.uploadedSkus = [];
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

        vm.onProdSettingCSVReady = function(data, error) {
            vm.uploadedSkus = [];
            if(data.data.length == 0 || error.length > 0) {
                UtilsService.Modal().close();
                UtilsService.Alert().show("Invalid file selected. Please ensure the file is a .csv file and contains the following fields: entity_id, values", {type:'danger', autoClose:true, timeout:5000});
                return;
            }
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            if (col_count != 2) {
                UtilsService.Modal().close();
                UtilsService.Alert().show("Please make sure you have the fields sku and value in the CSV file", {type:'danger', autoClose:true, timeout:5000});
                if(data_headers.includes('sku') && data_headers.includes('value')){return;}
                else{
                    UtilsService.Alert().show("Please make sure you have the fields sku and value in the CSV file", {type:'danger', autoClose:true, timeout:5000});
                }
                return;
            }
            vm.bulk_settings_data = data;
        }

        vm.parsedCSVData = [];

        vm.getErrorByKey = function (data, key) {
            return data[key];
        };

        vm.downloadCsv = function (type) {
            var csvContent = '';
            var csvName = '';
            if (type == "sample") {
                var data = [];
                csvName = 'product_update_sample.csv';
                data.push(vm.bulkUploadColumn);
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

        vm.download_product_settings_csv = function (type) {
            var data = [];
            var csvContent = '';
            var csvName = 'bulk_update_setting.csv';
            data.push(vm.bulkSettingsUploadColumn);
            data.forEach(function (infoArray, index) {
                var dataString = infoArray.join(',');
                csvContent += index < data.length ? dataString + '\n' : dataString;
            });
        download(csvContent, csvName, 'text/csv');
    };

        vm.openCommissionModal = openCommissionModal;

        $scope.$watch(function () {
            return vm.checkedProducts;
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
            checkAllProducts(newValue);
        }, true);
        
        vm.isCommissionColAdded = function () {
            return vm.custom_fields.indexOf('applicable_commission')  >= 0;
        }

        vm.isWeightChargeColAdded = function() {
            return vm.custom_fields.indexOf('weight_fee') >= 0;
        }

        vm.openStatusModal = function (status) {
            var products_ids = [];
            for(var product in vm.checkedProducts) {
                if(vm.checkedProducts[product] == 1) {
                    products_ids.push(product);
                }
            }

            if(products_ids.length > 0) {
                vm.checkedStores = {};
                var applicableTitle = "";
                var applicableStatusMessage = "";
                var statusValue = 0;
                if(status == 'enabled') {applicableTitle = "Enable Product(s)"; applicableStatusMessage = "enable"; statusValue = 1;}
                if(status == 'disabled') {applicableTitle = "Disable Product(s)"; applicableStatusMessage = "disable"; statusValue = 2;}
                UtilsService.Modal().show('views/modal-templates/product_status.html', {
                    title:applicableTitle,
                    showDefaultButtons:true,
                    mscope:vm,
                    status:status,
                    selectedProducts: products_ids,
                    buttons:[{
                        label:'Continue',
                        name:'status',
                        onClick:function(param) {
                            if (statusValue == 2 && !param.comment) {
                                vm.errorMessage = "Comment cannot be empty";
                                return;
                            }else {
                                vm.errorMessage = "";
                            }
                            UtilsService.loader().show();
                            ProductService.updateProductsStatus({status: statusValue, product_ids: products_ids, comment: param.comment}).then(function (response) {
                                UtilsService.loader().hide();
                                if(response.status == 'success') {
                                    UtilsService.Modal().close();
                                    if(response.data.failed_count == 0) {
                                        var action_count = response.data.successful_count == 1 ? ' Product was ' : ' Products were ';
                                        UtilsService.Alert().show(response.data.successful_count + action_count + " "+ applicableStatusMessage +" successfully. Refreshing... Please wait.", {type:'success', autoClose:true, timeout:3000});
                                        $timeout(function () {
                                            hardReloadProduct();
                                        }, 3000);
                                    }else{
                                        var failed = [];
                                        for(var d in response.data.failed_products) {
                                            if(response.data.failed_products[d].status != "") {
                                                failed.push(d);
                                            }
                                        }
                                        UtilsService.Alert().show( "Products "+ applicableStatusMessage +" successfully, but the listed product(s) failed. Product IDs:" + (failed.join(",")), {type:'danger', autoClose:false, timeout:3000});
                                        $timeout(function () {
                                            hardReloadProduct();
                                        }, 3000);
                                    }
                                }else{
                                    UtilsService.Modal().close();
                                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                                }
                            }, function () {
                                UtilsService.loader().hide();
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                            });
                        }}
                    ]
                });
            }

        };

        vm.onCommissionCSVReady = function (data, error) {
            vm.uploadedSkus = [];
            vm.parsedCSVData = [];
            if(error.length > 0 || data.data.length == 0) {
                vm.uploadedCsvData.message = "Invalid file detected. Please download the sample file.";
                return false;
            }
            for(var i = 0; i < data.data.length; i++) {
                if(vm.commission_selected_Action == 'create') {
                    if(typeof data.data[i].sku != 'undefined' &&
                    typeof data.data[i].commission != 'undefined') {
                        vm.parsedCSVData.push({
                            sku:data.data[i].sku,
                            commission: parseFloat(data.data[i].commission),
                            status:1
                        });
                    }
                }else if(vm.commission_selected_Action == 'remove') {
                    if(typeof data.data[i].sku != 'undefined' ) {
                        vm.parsedCSVData.push(data.data[i].sku);
                    }
                }
            }
            vm.csvParsed = true;
        };

        function onFilterClick(data) {
            var filter = [];
            for(var d in data) {
                if(typeof data[d] != 'undefined') {
                    if(d == 'applicable_commission') {
                        if(data[d] == '1') {
                            vm.custom_fields.push(d);
                        }else{
                            if('custom_fields' in vm.param_filter) {
                                vm.custom_fields = [];
                            }
                        }
                        continue;
                    }
                    if(d == 'weight_fee') {
                        if(data[d] == 1) {
                            vm.custom_fields.push(d);
                        }else{
                            if('custom_fields' in vm.param_filter) {
                                vm.custom_fields = [];
                            }
                        }
                        continue;
                    }
                    if(d == 'date_created_from' || d == 'date_created_to') {
                        var condition = d == 'date_created_to' ? '<=' : '>=';
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'created_at',
                                value : condition + '' + data[d] //Force it to type string
                            });
                        }

                    }else if(d == 'sku') {
                        var sku_filter = data[d].toString().trim();
                        if(sku_filter.length > 0) {
                            filter.push({
                                field: 'sku',
                                value: $.map(sku_filter.split(","), $.trim)
                            });
                        }
                    }else if(d == 'entity_id') {
                        var entity_id = data[d].toString().trim();
                        if(entity_id.length > 0) {
                            filter.push({
                                field: 'entity_id',
                                value: $.map(entity_id.split(","), $.trim)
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
                    }else if(d == 'fulfilment_type') {
                        var fulfilment_types = [];
                        for (var st in data[d]) {
                            if (data[d][st]) {
                                fulfilment_types.push(st);
                            }
                        }
                        filter.push({
                            field: 'fulfilment_type',
                            value: fulfilment_types
                        });

                    }else if(d == 'warranty_period'){
                        var warranty_periods = [];
                        for(var st in data[d]){
                            if(data[d][st]){
                                warranty_periods.push(st);
                            }
                        }
                        filter.push({
                            field: 'warranty_period.value',
                            value: warranty_periods
                        });
                    }else if(d == 'product_type') {
                        if (data[d]) {
                            var webStoreId = 1;
                            var type_id = '';
                            var st = data[d];

                            if (st == Definitions.Products.Types.GROCERIES) {
                                webStoreId = 2;
                            }
                            else {
                                if (st == Definitions.Products.Types.DIGITAL) {
                                    type_id = Definitions.Products.TypesId.VIRTUAL
                                }
                                else if (st == Definitions.Products.Types.PHYSICAL) {
                                    type_id = Definitions.Products.TypesId.SIMPLE;
                                }
                            }

                            filter.push({
                                field: 'web_store_id',
                                value: webStoreId
                            });
                            if (type_id !== '') {
                                filter.push({
                                    field: 'type_id',
                                    value: type_id
                                })
                            }
                        }
                    }else if(d == 'shop_name') {
                        var shop_name_filter = data[d].toString().trim();
                        if(shop_name_filter.length > 0) {
                            filter.push({
                                field: 'merchant.shop_name',
                                value : $.map(shop_name_filter.split(","), $.trim),
                                partial_match: true
                            });
                        }
                    }else if(d == 'name') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'name',
                                value : data[d],
                                partial_match: true
                            });
                        }
                    }else if(d == 'price_min' || d == 'price_max') {
                        var condition = d == 'price_max' ? '<=' : '>=';
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'price',
                                value : ""+ condition + data[d]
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

            ProductCache.removeAll();
            vm.products = [];
            vm.param_filter.filter = (filter);
            vm.param_filter.custom_fields = vm.custom_fields;
            loadProducts(vm.param_filter);
        }

        function goToNext(page) {
            if(vm.custom_fields.length > 0) { return false;}
            vm.param_filter.page = page;
            loadProducts(vm.param_filter);
        }
        
        function openCommissionModal(action) {
            vm.commission_selected_Action = action;
            if(action == 'create') {
                UtilsService.Modal().show('views/modal-templates/bulk_commission_creation.html', {
                    title:"Add Commission",
                    showDefaultButtons:true,
                    mscope:vm,
                    buttons:[{
                        label:'Submit',
                        name:'create_custom_commission',
                        onClick:function (params) {
                            if(vm.parsedCSVData.length > 0) {
                               vm.sendCommissionBatchedFiles = function (batchFileToUpload) {
                                   ProductService.createCommission({payload: batchFileToUpload}).then(function (response) {
                                       UtilsService.batchFileSentCounter++;
                                       if (UtilsService.batchedTaskErrorsCount === 0 && UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)) {
                                               UtilsService.batchFileSentCounter = 0;
                                               UtilsService.Modal().close();
                                               UtilsService.finishBatchTask();
                                               UtilsService.loader().hide();
                                               UtilsService.Alert().show("Commissions settings created for the SKUs successfully... Refreshing...", {
                                                   type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                                       $window.location.reload();
                                                   }
                                               });
                                       } else {
                                               if(response.data.length > 0 || UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)){
                                                   if (response.data.length > 0){
                                                       UtilsService.batchedTaskErrorsCount++;
                                                   }
                                                   if (UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)) {
                                                       UtilsService.batchFileSentCounter = 0;
                                                       UtilsService.Modal().close();
                                                       UtilsService.finishBatchTask();
                                                       UtilsService.loader().hide();
                                                       UtilsService.Alert().show("The file uploaded had error(s) kindly fix and re-upload", {
                                                           type: 'danger', autoClose: true, timeout: 3000
                                                       });
                                                   }
                                               }
                                       }
                                   }, function (error) {
                                       UtilsService.Alert().show(Definitions.NetworkError, {
                                           type: 'danger',
                                           autoClose: true,
                                           timeout: 3000
                                       });
                                   });
                               };
                                UtilsService.loader().show();
                                UtilsService.initializeBatchTask(vm.sendCommissionBatchedFiles, vm.parsedCSVData);
                            }else {
                                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
                            }

                        }
                    }]
                }, []);
            }else if(action == 'remove') {
                UtilsService.Modal().show('views/modal-templates/bulk_commission_creation.html', {
                    title:"Remove Commissions ",
                    showDefaultButtons:true,
                    mscope:vm,
                    buttons:[{
                        label:'Submit',
                        name:'remove_custom_commission',
                        onClick:function (params) {
                            //removeCommission
                            if(vm.parsedCSVData.length > 0) {
                                vm.removeCommissionBatchedFiles = function (batchedFileToUpload) {
                                    ProductService.removeCommission({sku: batchedFileToUpload}).then(function (response) {
                                     UtilsService.batchFileSentCounter++;
                                    if(UtilsService.batchedTaskErrorsCount === 0 && UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)) {
                                        UtilsService.Modal().close();
                                        UtilsService.finishBatchTask();
                                        UtilsService.loader().hide();
                                        UtilsService.batchFileSentCounter = 0;
                                        UtilsService.Alert().show("Commissions settings removed for the SKUs successfully... Refreshing...", {type:'success', autoClose:true, timeout:3000, onClose:function () {
                                            $window.location.reload();
                                        }});
                                    }else {
                                        if(response.data.length > 0 || UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)) {
                                            if (response.data.length > 0) {
                                                UtilsService.batchedTaskErrorsCount++;
                                            }
                                            if (UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)) {
                                                UtilsService.Modal().close();
                                                UtilsService.finishBatchTask();
                                                UtilsService.loader().hide();
                                                UtilsService.batchFileSentCounter = 0;
                                                UtilsService.Alert().show("The file uploaded had error(s) kindly fix and re-upload.", {type:'danger', autoClose:true, timeout:3000});
                                            }
                                        }
                                    }
                                }, function (error) {
                                    UtilsService.Alert().show(Definitions.NetworkError, {type:'danger', autoClose:true, timeout:3000});
                                });
                            };
                                UtilsService.loader().show();
                                UtilsService.initializeBatchTask(vm.removeCommissionBatchedFiles, vm.parsedCSVData);
                            }else {
                                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
                            }

                        }
                    }]
                }, []);
            }

        }

        function loadProducts(params) {
            if(typeof $routeParams.status != 'undefined') {
                vm.page_status = ASSIGNED_PRODUCTS;
                getReviewerProducts(params);
            }else {
                vm.page_status = ALL_PRODUCTS;
                vm.showFilters = true;
                $timeout(function() {
                    ProductService.getProducts(params).then(function(response){
                        vm.products = [];
                        vm.product_images = [];
                        if(response.status === Definitions.NetworkStatus.SUCCESS) {
                            if(response.data.list.length > 0) {
                                for(var i = 0; i < response.data.list.length; i++) {
                                    vm.products.push(response.data.list[i]);
                                    vm.product_images.push(response.data.list[i].main_image);
                                }
                            }
                            vm.pagination.paging = response.data.paging;
                            vm.pagination.count = response.data.count;
                            vm.pagination.total_count = response.data.total_count;
                            vm.all_checked = 0;
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }, function() {
                        UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
                    });
                }, 1);
            }
        }

        function publishUpdate (data,type) {
            var request = '';
            if(data.length > 0) {
                var payload = {products: data};
                if(type === 'reject'){
                    var product_ids = [];
                    var comments = [];
                    data.forEach(function (product) {
                        product_ids.push(product.product_id);
                        comments.push(product.comment);
                    });
                    payload = {status: Definitions.Products.Status.PRODUCT_STATUS_CODE_FIX, product_ids: product_ids, comment: comments};
                    request =  ProductService.updateProductsStatus(payload);
                }
                else {
                    payload = {products: data};
                     request = ProductService.bulkUpdate(payload);
                }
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
                                        $window.location.reload();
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
                UtilsService.initializeBatchTask(vm.sendProductUpdateBatchedFiles, vm.products);
            }else {
                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
            }

        }

        function checkAllProducts(value) {
            for(var d in vm.products) {
                vm.checkedProducts[vm.products[d].entity_id] =  value;
            }
        }

        function resetUploader() {
            vm.productsUpdateType = {
                qty: false, price:false, special_price: false
            };
            vm.bulkUploadColumn = ['sku'];
            vm.checkedProducts = {};
            vm.csvParsed = false;
            vm.uploadedCsvData = {
                message: "",
                serverError: false,
                errors: [],
                success: []
            };
        }

        function hardReloadProduct() {
            ProductCache.removeAll();
            resetUploader();
            loadProducts(vm.param_filter);
        }

        function bulkReject() {
            vm.bulkUploadColumn = ['product_id', 'reasons', 'comment'];
            UtilsService.Modal().show("views/modal-templates/bulk_reject_product.html", {
                title:"Bulk Add Products",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function() {
                        publishUpdate(vm.uploadedCsvData.success, 'reject');
                    }
                }]
            });
        }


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
        }

        function getReviewerProducts(params) {
            ProductReviewService.getReviewerProducts({filters: {'officer.id': ShqAdmin.profile.id}, page:params.page, count:params.count}).then(function (response) {
                vm.products = [];
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    if(response.data.list.length > 0) {
                        for(var i = 0; i < response.data.list.length; i++) {
                            vm.products.push(response.data.list[i].product);
                            vm.product_images.push(response.data.list[i].main_image);
                        }
                    }
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;
                    vm.all_checked = 0;
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                }
            }, function() {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        function toggleProducts() {
            if(vm.page_status === ASSIGNED_PRODUCTS){
                $location.path('/products/status');
            }
            else {
                $location.path('/products');
            }
        }

    }]);
}();