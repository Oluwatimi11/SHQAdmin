/**
 * Created by akin.akindolani on 12/21/16.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('InvoiceController', ['$scope','UtilsService','Definitions','InvoiceService', '$timeout','$window', 'ngProgressFactory', function ($scope, UtilsService, Definitions, InvoiceService, $timeout, $window, ngProgressFactory) {
        
        var vm = this;
        vm.page_filter_param = {
            count: 20
        };
        vm.reasonError = false;
        vm.csvParsed = false;
        vm.uploadedCsvData = {
            errors: []
        };
        vm.can_mark_as_paid = UtilsService.Helpers().hasRole(Definitions.Roles.FINANCE);
        vm.currentUser = ShqAdmin.profile;
        vm.checkedInvoices = {};
        vm.pagination = {};
        vm.check_length = 0;
        vm.all_checked = false;
        vm.page_size = 100;
        vm.onFilterClick = onFilterClick;
        vm.invoices = [];
        vm.invoice_action_type = '';
        var reasonStatus = ['1'];
        vm.progressbar = ngProgressFactory.createInstance();

        vm.parsedCSVData = null;

        vm.changePageSize = function (value) {
            vm.page_filter_param.count = value;
            vm.invoices = [];
            getInvoices();
        };
        vm.nextPage = function(page) { goToNext(page); };

        $timeout(function () {
            getInvoices();
        }, 1);

        //Watches
        $scope.$watch(function () {
            return vm.all_checked;
        }, function (newValue) {
            checkInvoices(newValue);
        }, true);

        $scope.$watch(function () {
            return vm.checkedInvoices;
        }, function (new_val) {
            vm.check_length = 0;
            for(var d in new_val) {
                if(new_val[d] == 1) {
                    vm.check_length += 1;
                }
            }
        }, true);
        
        vm.updateInvoiceStatus = function (invoice_status) {
            
            if(reasonStatus.indexOf(invoice_status) >= 0) {
                UtilsService.Modal().show('views/modal-templates/invoice_status_reason.html',
                    {title:"Reason",showDefaultButtons:true,
                        mscope:vm,
                        buttons:[
                        {label:'Proceed', class:'btn-primary',name:'proceed', onClick:function(param) {
                            if( param.reason && param.reason.trim().length > 0) {
                                vm.reasonError = false;
                                var payload = [];
                                for(var invoice in vm.checkedInvoices) {
                                    if(vm.checkedInvoices[invoice] == 1) {
                                        payload.push({
                                            status: invoice_status,
                                            reference:invoice,
                                            description:param.reason
                                        });
                                    }
                                }
                                updateStatus(payload);
                            }else {
                                vm.reasonError = true;
                            }
                        }}
                    ]});
            }else {
                var payload = [];
                for(var invoice in vm.checkedInvoices) {
                    if(vm.checkedInvoices[invoice] == 1) {
                        payload.push({
                            status: invoice_status,
                            reference:invoice
                        });
                    }
                }
               updateStatus(payload);
            }
            
           
          
        };

        vm.onCSVReady = function (data, error, type) {
            console.log(type);
            vm.invoice_action_type = type;
            if(data) {
                if(data.errors.length > 0) {
                    UtilsService.Alert().show("There was an error parsing the CSV file. Please ensure the file is well filled.", {
                        type: 'danger',
                        autoClose: true,
                        timeout: 5000
                    });
                    return;
                }

                vm.csvParsed = true;
                vm.parsedCSVData = data.data;
            }else{
                UtilsService.Alert().show("There was an error parsing the CSV file. Please ensure the file is well filled.", {
                    type: 'danger',
                    autoClose: true,
                    timeout: 5000
                });
            }
        };

        vm.createNewInvoice = function () {
           UtilsService.Modal().show('views/modal-templates/bulk_invoice_creation.html', {
               title:'Create New Invoice', showDefaultButtons:true,
               invoice_type:'',
               send_notification:'0',
               invoice_types:['regular', 'order'],
               mscope:vm,
               buttons:[
                   {label:'Create invoice', class:'btn-success', name:'create-invoice',
                       hideOnClick:true,
                       onClick: function (param) {

                       if(vm.parsedCSVData != null) {
                           UtilsService.loader().show();
                           var type = param.invoice_type == 'regular' ? 'regular' : 'order_invoice';

                           var batchedFilesSentCounter = 0;
                           var lengthOfFileToBeSent = vm.parsedCSVData.length;
                           var sizeOfBatchedFile = 500;
                           var noOfFilesToBeSent = Math.ceil(lengthOfFileToBeSent/sizeOfBatchedFile);
                           var startIndex = 0;
                           var endIndex = sizeOfBatchedFile;
                           var batchedFileToBeSent = (vm.parsedCSVData).slice(startIndex, endIndex);
                           var progressBarOffset = 5;
                           var batchedError = [];

                           vm.progressbar.setHeight('10px');
                           vm.progressbar.set(progressBarOffset);

                           vm.sendBatchedFiles = function (batchedFileToSend, param) {
                               InvoiceService.createInvoices({
                                   data: batchedFileToSend,
                                   send_notification: param.send_notification
                               }, type).then(function (response) {
                                   batchedFilesSentCounter++;
                                   vm.progressbar.set(batchedFilesSentCounter/noOfFilesToBeSent * (100 - progressBarOffset));
                                   if (batchedFilesSentCounter === noOfFilesToBeSent) {
                                       vm.progressbar.complete();
                                       UtilsService.loader().hide();
                                   }
                                   if (response.status === Definitions.NetworkStatus.SUCCESS) {
                                       if (response.data.length > 0) {
                                           batchedError = batchedError.concat(response.data);
                                       } else {
                                           if (batchedFilesSentCounter === noOfFilesToBeSent && vm.uploadedCsvData.errors.length === 0) {
                                               UtilsService.Modal().close();
                                               UtilsService.Alert().show("Invoices created successfully.", {
                                                   type: 'success',
                                                   autoClose: true,
                                                   timeout: 5000
                                               });
                                           }
                                       }
                                       vm.uploadedCsvData.errors = batchedError;
                                       if(batchedFilesSentCounter === noOfFilesToBeSent && vm.uploadedCsvData.errors.length > 0){
                                           vm.uploadedCsvData.serverError = true;
                                       }
                                   } else {
                                       UtilsService.Alert().show(response.message, {
                                           type: 'danger',
                                           autoClose: true,
                                           timeout: 5000
                                       });
                                   }
                               }, function () {
                                   if(batchedFileToBeSent === noOfFilesToBeSent){
                                       UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                           type: 'danger',
                                           autoClose: true,
                                           timeout: 5000
                                       });
                                   }
                               });
                           };

                           for (var count = 1; count <= noOfFilesToBeSent; count++){
                               vm.sendBatchedFiles(batchedFileToBeSent, param);
                               startIndex = endIndex;
                               if(count !== lengthOfFileToBeSent-1){
                                   endIndex += sizeOfBatchedFile;
                               }else{
                                   endIndex = lengthOfFileToBeSent;
                               }
                               batchedFileToBeSent = vm.parsedCSVData.slice(startIndex, endIndex);
                           }
                       }else{
                           UtilsService.Alert().show("There was an error parsing the CSV file. Please ensure the file is well filled.", {
                               type: 'danger',
                               autoClose: true,
                               timeout: 5000
                           });
                       }
                   }}
               ]
           })
        };

        vm.updateInvoiceAsPaid = function () {
            UtilsService.Modal().show('views/modal-templates/bulk_invoice_update.html', {
                title:'Mark As Paid', showDefaultButtons:true,
                mode_of_payment:'Manual',
                send_notification:'0',
                modes_of_payment:['Manual'],
                mscope:vm,
                buttons:[
                    {label:'Mark as paid', class:'btn-success', hideOnClick:true, name:'mark-invoice', onClick: function (param) {
                        if(vm.parsedCSVData != null) {
                            if(vm.parsedCSVData.length > 0) {
                                var payload = [];
                                var len = vm.parsedCSVData.length;
                                for(var i = 0; i < len; i++) {
                                    if(vm.parsedCSVData[i].reference &&
                                        vm.parsedCSVData[i].amount &&
                                        vm.parsedCSVData[i].payment_details
                                    ) {
                                        payload.push({
                                            reference: vm.parsedCSVData[i].reference,
                                            amount: vm.parsedCSVData[i].amount,
                                            mode_of_payment: param.mode_of_payment,
                                            payment_details: vm.parsedCSVData[i].payment_details,
                                            status: Definitions.InvoiceStatuses.PAID
                                        });
                                    }
                                }
                            }
                            if(payload.length > 0) {
                                UtilsService.loader().show();
                                InvoiceService.updateInvoices({data:payload, send_notification:param.send_notification}).then(function (response) {
                                    UtilsService.loader().hide();
                                    if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                        if(response.data.length > 0) {
                                            vm.uploadedCsvData.errors = response.data;
                                            vm.uploadedCsvData.serverError = true;
                                        }else {
                                            UtilsService.Modal().close();
                                            UtilsService.Alert().show("Invoices updated successfully.", {
                                                type: 'success',
                                                autoClose: true,
                                                timeout: 5000
                                            });
                                        }
                                    }else{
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
                            }else{
                                UtilsService.Alert().show("There was an error parsing the CSV file due to missing column headers. Please ensure the file is well filled. If this persist, download the Sample file to proceed.", {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 5000
                                });
                            }

                        }else{
                            UtilsService.Alert().show("There was an error parsing the CSV file. Please ensure the file is well filled. If this persist, download the Sample file to proceed.", {
                                type: 'danger',
                                autoClose: true,
                                timeout: 5000
                            });
                        }
                    }}
                ]
            })
        };
        
        vm.downloadCsvError = function() {
           var error_data = [];
            var csvContent = "";
            var error_temp = vm.uploadedCsvData.errors.slice();
            var error_keys = Object.keys(error_temp[0]);
            var len = error_temp.length;
            csvContent = error_keys.join(",") + '\n';
            for(var i = 0; i < len; i++) {
                if(error_temp[i]) {
                    for(var j = 0; j < error_keys.length; j++) {
                        error_data.push(error_temp[i][error_keys[j]]);
                    }
                    csvContent += error_data.join(',') + '\n';
                }
                error_data = [];

            }
            var csvName = 'uploaded_products_error.csv';

            UtilsService.download(csvContent, csvName, 'text/csv');
        };
        
        vm.downloadCsv = function (type) {
            var content = "";
            switch(type) {
                case 'order-invoice':
                    content = "order_number,amount,description\n";
                    break;
                case 'regular-invoice':
                    content = "amount,merchant_id,description\n";
                    break;
                case 'full-invoice':
                    content = "reference,Store ID,Store Name,Amount,Created Date,Due Date,Payment Date,Payment Detail,Status\n"
                    var i = 0;
                    while(vm.invoices[i]){
                        if(typeof vm.invoices[i] != null) {
                            content += vm.invoices[i].reference.toString() + "," + vm.invoices[i].merchant.merchant_id + ',' + vm.invoices[i].merchant.shop_name + ',' + vm.invoices[i].amount + ',' + vm.invoices[i].date_to_invoice + ',' + vm.invoices[i].due_date + ',' + vm.invoices[i].payment_date + ',' + vm.invoices[i].payment_details + ',' + vm.invoices[i].status + '\n';
                        }
                        i++;
                    }
                    UtilsService.download(content,type + '.csv',"text/csv");
                    break;
                case 'mark-as-paid':
                    content = "reference,amount,payment_details\n";
                    break;
            }
            UtilsService.download(content,type + '.csv',"text/csv");
        }
        
        function goToNext(page) {
            vm.page_filter_param.page = page;
            getInvoices();
        }
        
        function updateStatus(payload){
           
            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                {title:"Confirmation",showDefaultButtons:true, buttons:[
                    {label:'Proceed', class:'btn-danger',name:'proceed', onClick:function(param) {
                        UtilsService.Modal().close();
                        UtilsService.loader().show();
                        InvoiceService.updateInvoices({data: payload}).then(function (response) {
                            UtilsService.loader().hide();
                            if(response.status == 'success') {

                                UtilsService.Alert().show("Updated "+ payload.length + " invoice(s) successfully. Please wait...", {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 5000
                                });
                                $timeout(function () {
                                    $window.location.reload();
                                }, 3000);
                            }else{
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 5000
                                });
                            }
                        }, function () {
                            UtilsService.loader().hide();
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
                        });
                    }}
                ]});
        }

        function onFilterClick(data) {
            var filter = [];
            for(var d in data) {
                if(typeof data[d] != 'undefined') {
                    if(d == 'date_to_invoice') {
                        if(data[d].toString().trim().length > 0) {
                            var condition = '';
                            for(var j in data[d]) {
                                if(data[d][j] != '') {
                                    condition = j == 'from' ? '>=' : '<=';
                                    filter.push({
                                        field: 'date_to_invoice',
                                        value : condition + data[d][j]
                                    });
                                }

                            }

                        }

                    }else if(d == 'payment_date') {
                        if(data[d].toString().trim().length > 0) {
                            var cond = '';
                            for(var j in data[d]) {
                                if(data[d][j] != '') {
                                    cond = j == 'from' ? '>=' : '<=';
                                    filter.push({
                                        field: 'payment_date',
                                        value : cond + data[d][j]
                                    });
                                }

                            }

                        }

                    }else if(d == 'status') {
                        var statuses = [];
                        for(var st in data[d]) {
                            if(data[d][st]) {
                                statuses.push(st);
                            }
                        }
                        if(statuses.length > 0) {
                            filter.push({
                                field: 'status',
                                value : statuses
                            });
                        }

                    }else if(d == 'shop_name') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'merchant.shop_name',
                                value : data[d],
                                partial_match: true
                            });
                        }
                    }else if(d == 'email') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'merchant.email',
                                value : data[d],
                                partial_match: true
                            });
                        }
                    }else if(d == 'reference') {
                        if(data[d].toString().trim().length > 0) {
                            var references = data[d].split(',');
                            filter.push({
                                field: 'reference',
                                value : references
                            });
                        }
                    }else if(d == 'merchant_id') {
                        if (data[d].toString().trim().length > 0) {
                            var ids = data[d].split(',');
                            filter.push({
                                field: 'merchant.merchant_id',
                                value: ids
                            });
                        }
                    }else if(d =='officer_email') {
                        if(data[d].toString().trim().length > 0) {
                            var email = data[d].split(',');
                            filter.push({
                                field: 'officer.email',
                                value : email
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
            vm.page_filter_param.filters = JSON.stringify(filter);
            vm.invoices = [];
            getInvoices();
        }

        function getInvoices() {
            UtilsService.loader().show();
            InvoiceService.getAllInvoices(vm.page_filter_param).then(function (response) {
                vm.invoices = [];
                UtilsService.loader().hide();
                if(response.status == 'success') {
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;
                    for(var i = 0; i < response.data.list.length; i++) {
                        vm.invoices.push(response.data.list[i]);
                    }
                    vm.all_checked = 0;
                }else{
                    UtilsService.Alert().show(response.message);
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError);
            });
        }

        function checkInvoices(value) {
            for(var d in vm.invoices) {
                vm.checkedInvoices[vm.invoices[d].reference] =  value;
            }
        }
    }]);
}();