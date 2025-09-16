/**
 * Created by charles on 7/31/17.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('BulkController', ['$scope', 'BulkService', '$timeout', 'UtilsService','Definitions', '$location','BulkCache', '$window', function($scope, BulkService, $timeout, UtilsService, Definitions, $location, BulkCache, $window) {
        var vm = this;
        vm.uploadedCsvData = {
            message: "",
            serverError: false,
            errors: [],
            success: []
        };
        vm.uploaderConfigs = [];
        vm.bulkUploadColumns = [];
        vm.showUploadPanel = 'display:none';
        vm.recordsToUpload = [];
        vm.bulkUpdate = bulkUpdate;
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

        $timeout(function(){
            getBulkUploadConfig();
        }, 5);

        function getBulkUploadConfig() {
            UtilsService.loader().show();
            BulkService.getBulkUploadConfigs().then(function (response) {
                UtilsService.loader().hide();
                if (response.status == 'success') {
                    vm.uploaderConfigs = response.data;
                } else {
                    UtilsService.Alert().show("Error fetching upload configurations.", {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            });
        }

        function bulkUpdate(config) {
            vm.bulkUploadColumns = [];
            vm.bulkUploadColumns = config.params;
            UtilsService.Modal().show("views/modal-templates/bulk_update.html", {
                title: config.label,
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
                        doBulkUpdate(vm.uploadedCsvData.success, config);
                    }
                }]
            });

        }

        vm.downloadCsv = function (type) {
            var csvContent = '';
            var csvName = '';
            var cols = [];
            var data = [];
            if (type == "sample") {
                csvName = 'bulk_update_sample.csv';
                data = JSON.parse(vm.bulkUploadColumns);
                for(var k in data) cols.push(k);
                csvContent = cols;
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
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            vm.data_headers = data_headers[0];
            var possible_cols = null;
            var cols = [];
            var uploadColumns = JSON.parse(vm.bulkUploadColumns);
            for(var k in uploadColumns) cols.push(k);
            for(var d in bulkUploadStandards) {
                if(cols.length == col_count) {
                    var t = UtilsService.CsvProcessor().isArrayDiff(data_headers, cols);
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
                    vm.uploadedCsvData.message = "Error in File: The CSV must contain only " + vm.bulkUploadColumns.length + " columns. (" + vm.bulkUploadColumns + " )";
                }
            }

        };

        /**
         * @param data
         * @param config
         * @returns {*}
         */
        function preparePayload(data, config){
            var payload = null;
            switch(config.type){
                case '1' :
                    payload = prepareType1Payload(data,config.id);
                    break;
                case '2' :
                    payload = {data: data,rule_id: config.id};
                    break;
                default:
                    UtilsService.Alert().show("Invalid Upload Configuration selected.", {type:'danger', autoClose:true, timeout:3000});
                    return;
            }
            return payload;
        }

        /**
         * Assuming that only one attribute column will
         * be required here
         * @param data
         * @param config_id
         * @returns {{}}
         */
        function prepareType1Payload(data,config_id){
            var array_attribute_values = [];
            var column = '';
            var payload = {};
            var payload_attribute_field = {};
            data.forEach (function(d) {
                for (var k in d) {
                    if(column == '')
                        column = k;
                    array_attribute_values.push(d[k]);
                }
            });
            payload_attribute_field[column] = array_attribute_values;
            payload['data'] = payload_attribute_field;
            payload['rule_id'] = config_id;
            return payload;
        }

        /**
         *
         * @param data
         * @param config
         */
        function doBulkUpdate (data, config) {
            if(data.length > 0) {
                var payload = preparePayload(data, config);
                vm.sendBulkUpdateBatchedFiles = function (batchFileToUpload) {
                    BulkService.doBulkUpdate(payload).then(function (response) {
                        UtilsService.batchFileSentCounter++;
                        if(UtilsService.isBatchTaskComplete(UtilsService.batchFileSentCounter)){
                            if (UtilsService.batchedTaskErrorsCount === 0){
                                UtilsService.batchFileSentCounter = 0;
                                UtilsService.Modal().close();
                                UtilsService.finishBatchTask();
                                UtilsService.loader().hide();
                                UtilsService.Alert().show(config.label+" done successfully... Refreshing...", {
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
                UtilsService.initializeBatchTask(vm.sendBulkUpdateBatchedFiles, data);
            }else {
                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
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
    }]);
}();
