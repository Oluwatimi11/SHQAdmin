/**
 * Created by akin.akindolani on 7/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('WarehouseDetailController', ['$scope','$timeout','$routeParams','ConsignmentService','SharedData','UtilsService','Definitions','$location','$window', function($scope, $timeout, $routeParams, ConsignmentService, SharedData, UtilsService, Definitions, $location) {
        var vm = this;
        vm.batch_type = $routeParams.batch_type;
        vm.batch_number = $routeParams.batch_number;
        vm.product_summary = 0.00;
        vm.product_summary_qty = 0;
        vm.scheduled_at = null;
        vm.batch = {};
        vm.update_reason_required = false;
        vm.declined_products =[];
        vm.cancellation_reason = [{label:'Items Not in Acceptable Condition',text_required:false, text:'', selected:false},
            {label:'Wrong Product Description',text_required:false, text:'', selected:false},
            {label:'Failed QA',text_required:false, text:'', selected:false},
            {label:'Quantity Mismatch',text_required:false, text:'', selected:false},
            {label:'Not Valid for Warehousing',text_required:false,text:'',selected:false},
            {label:'Others',text_required:true, text:'', selected:false}];

        vm.IsVisible = false;
        vm.validation_error = '';

        $timeout(function () {
            ConsignmentService.getBatchDetail( vm.batch_number, vm.batch_type).then(function (response) {
                if(response.status == 'success' && response.data.status == 'success') {
                    vm.batch = response.data.data
                }else{
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.data.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
            }, function (error) {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });

        }, 10);

        vm.setDate = function (selectedDate) {
            vm.scheduled_at = selectedDate;
        };
        
        vm.sumItemValue = function (item) {
            vm.product_summary += item.unit_price;
            vm.product_summary_qty += item.qty;
            return true;
        }
        
        vm.showBatchScheduleWindow = function (status) {
            UtilsService.Modal().show('views/modal-templates/batch_schedule.html',
                {title:'Approve and Schedule Batch',showDefaultButtons:true,
                    mscope:vm,/*scope of this passed into the modal*/
                    buttons:[
                        {label:'Approve Request',name:'approve', onClick:function(param) {
                            updateBatchStatus(status);
                        }}
                    ]});
        };

        vm.cancelBatch = function (status) {
            UtilsService.Modal().show('views/modal-templates/cancel_batch_modal.html',
                {title:'Cancel Batch Request',showDefaultButtons:true,
                    mscope:vm,/*scope of this passed into the modal*/
                    update_type: 'cancel',
                    buttons:[
                        {label:'Cancel Request',name:'cancel', onClick:function(param) {
                            vm.scheduled_at = vm.batch.scheduled_at;
                            vm.update_reason = '';
                            for (var x in vm.cancellation_reason){
                                if(vm.cancellation_reason[x].selected == true && vm.cancellation_reason[x].label != 'Others'){
                                    vm.update_reason += vm.cancellation_reason[x].label + ', ';
                                }
                                if(vm.cancellation_reason[x].label == 'Others'){
                                    if(vm.cancellation_reason[x].text.length == 0){
                                        vm.validation_error = 'Please Specify Other Reason(s)';
                                        break;
                                    }else{
                                        vm.update_reason += vm.cancellation_reason[x].text + ',';
                                    }

                                }
                            }
                            if(!vm.update_reason && vm.validation_error != '') return;
                            updateBatchStatus(status);

                        }}
                    ]});
        };
        
        vm.declineBatch = function (status) {
            if(vm.declined_products.length > 0) {
                UtilsService.Modal().show('views/modal-templates/confirm-batch-decline.html',
                    {title:'Confirmation',showDefaultButtons:true,
                        mscope:vm,/*scope of this passed into the modal*/
                        update_type: 'decline',
                        buttons:[
                            {label:'Decline Request',name:'cancel', onClick:function(param) {
                                vm.scheduled_at = vm.batch.scheduled_at;
                                updateBatchStatus(status);
                            }}
                        ]});
            }
            else{
                UtilsService.Alert().show('You must have declined a product before you can take this action', {type:'danger', autoClose:true, timeout:30000});
            }

        };

        vm.declineProduct = function (product) {
          UtilsService.Modal().show('/views/modal-templates/decline_product.html' ,
              {
                  title:'Decline Product from Batch', showDefaultButtons:true,
                  mscope:vm,
                  update_type: 'decline',
                  product:product,
                  buttons :[
                      {
                          label:'Decline',
                          name:'decline',
                          onClick: function (param) {
                              vm.update_reason = '';
                              for (var x in vm.decline_reasons){
                                  if(vm.decline_reasons[x]){
                                      vm.update_reason += x + ', ';
                                  }
                              }
                              vm.update_reason = vm.update_reason.slice(0, -2);
                              if(vm.update_reason){
                                  product.decline_reason =  vm.update_reason;
                                  vm.declined_products.push(product.product_id);
                                  UtilsService.Alert().show("Product declined succesfully", {type:'success', autoClose:true, timeout:3000});
                                  UtilsService.Modal().close();
                              }

                          }
                      }
                  ]
              }
          )
        };

        vm.removeProductDecline = function (product) {
            if(product.product_id) {
                vm.declined_products.splice( vm.declined_products.indexOf(product.product_id),1);
                product.decline_reason = null;
                UtilsService.Alert().show("Product removed from decline list", {type:'success', autoClose:true, timeout:3000});
            }
        };

        function updateBatchStatus(status) {
            ConsignmentService.updateBatch({batch_number:vm.batch.batch_number, action:vm.batch_type, status:status, scheduled_at:vm.scheduled_at, update_reason: vm.update_reason, items:vm.batch.items}).then(function (response) {
                if(response.status == 'success') {
                    UtilsService.Modal().close();
                    UtilsService.Alert().show("Batch updated successfully to "+status.toString().toUpperCase(), {type:'success', autoClose:true, timeout:3000,
                        onClose: function () {
                            /**
                             * Commented out temporarily pending
                             * decision om notification sending from shq
                             */
                            //sendNotification();
                            $window.location.reload();
                        }});
                }else{
                    UtilsService.Modal().close();
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:3e4});
                    }else{
                        UtilsService.Alert().show(response.message.message, {type:'danger', autoClose:true, timeout:3e4});
                    }
                }
            }, function (error) {
                UtilsService.Modal().close();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        function sendNotification (){
            ConsignmentService.sendNotification({batch_number:vm.batch_number, type:vm.batch_type});
        }

    }]);

}();