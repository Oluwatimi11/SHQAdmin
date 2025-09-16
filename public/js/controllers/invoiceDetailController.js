/**
 * Created by akin.akindolani on 12/21/16.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('invoiceDetailController', ['$scope','UtilsService','Definitions','InvoiceService', '$timeout','$window','$routeParams', function ($scope, UtilsService, Definitions, InvoiceService, $timeout, $window, $routeParams) {
        
        var vm = this;
        vm.invoice = {};
        vm.invoice_id = $routeParams.invoice_id;
        vm.can_edit_invoice = UtilsService.Helpers().hasRole(Definitions.Roles.FINANCE);

        $timeout(function () {
            getInvoiceDetail(vm.invoice_id);
        }, 1);
        
        vm.removeInvoiceItem = removeInvoiceItem;
    
        function getInvoiceDetail(invoice_id) {
            InvoiceService.getDetail({invoice_id: invoice_id}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.invoice = response.data;
                }else {
                    UtilsService.Alert().show(response.message,  {type:'danger', autoClose:true, timeout:30000});
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }
        
        function removeInvoiceItem(item_id) {
            var payload = [item_id];
            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',
                { title: "Confirmation",showDefaultButtons:false, buttons:[
                    {label:'Yes',class:'btn-danger', name:'proceed', onClick:function () {
                        UtilsService.Modal().close();
                        InvoiceService.deleteInvoiceItem({
                            invoice_id:vm.invoice_id,
                            action:'delete',
                            data:payload
                        }).then(function (response) {
                            if(response.status == Definitions.NetworkStatus.SUCCESS) {
                                if(response.data.successful.length == payload.length ) {
                                    UtilsService.Alert().show("Invoice item deleted successfully. Please wait... ",  {type:'success', autoClose:true, timeout:30000, onClose:function () {
                                        $window.location.reload();
                                    }});
                                }else {
                                    UtilsService.Alert().show("Invoice item(s) deleted successfully, but the following item(s) failed . Please wait... " + response.data.invalid_items.join(','),  {type:'warning', autoClose:true, timeout:30000, onClose:function () {
                                        $window.location.reload();
                                    }});
                                }
                            }else {
                                UtilsService.Alert().show(response.message,  {type:'danger', autoClose:true, timeout:30000});
                            }
                        }, function () {
                            UtilsService.loader().hide();
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
                        });
                    }},
                    {label: 'No', class: 'btn-primary', name: 'no', onClick: function () {
                        UtilsService.Modal().close();
                    }}]
            });
        }

    }]);
}();