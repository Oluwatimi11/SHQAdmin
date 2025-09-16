'use strict';
!function(){
    var app = angular.module('ShqAdmin.controllers');
    app.controller('B2bOrderListController', ['UtilsService', 'OrderService','Definitions', '$routeParams', function(UtilsService, OrderService, Definitions, $routeParams) {
        var vm = this;
        vm.orders = {};
        vm.suggestiveFilterKeys = ['order', 'store_name', 'store_phone'];
        vm.entity_id = $routeParams.order_id;
        vm.commercial_id = '';
        vm.total_count = 0;
        vm.count = 0;
        vm.pagination = {}
        vm.orderParentParams = {
            action: vm.entity_id,
            field: 'child_orders.entity_id',
            embed: 'child_orders'
        };
        vm.orderChildParams = {
            fields:'*,order_items.*,address.*,auto_action_date,is_before_sf, merchants.shop_name, merchants.email, merchants.firstname, merchants.lastname',
            embed:'order_items,address,return_delivery, merchants'
        }
        vm.filters = []; var c = 0;
        getOrders();
        vm.createSalesRequest = createSalesRequest;
        vm.onEnterHit = handleSearchClick;
        vm.onFilterClick = handleFilterClick;
        vm.changePageSize = function (value) {
            vm.orderParams.count = value;
            getOrders();

        };
        vm.nextPage = function (page) {
            vm.orderParams.page = page;
            getOrders();
        }
        function getOrders() {
            UtilsService.loader().show();
            OrderService.getOrderDetail(vm.orderParentParams).then(function (resp) {
                var childEntities = [];
                if(resp.status == 'success') {
                    vm.commercial_id = resp.data.commercial_id;
                    for(var childEntity in resp.data.child_orders) {
                        childEntities.push(resp.data.child_orders[childEntity].entity_id);
                    }
                    if(childEntities.length > 0) {
                        vm.filters.push({
                            field: 'entity_id',
                            value: childEntities
                        });
                        vm.orderChildParams.filters = JSON.stringify(vm.filters);
                        OrderService.getOrders(vm.orderChildParams).then(function(response) {
                            if(response.status == 'success') {
                                vm.orders = response.data.list;
                                vm.total_count = response.data.total_count;
                                vm.count = response.data.count;
                                vm.pagination.paging = response.data.paging;
                                vm.pagination.count = response.data.count;
                                vm.pagination.total_count = response.data.total_count;
                                UtilsService.loader().hide();
                            } else {
                                UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                            }
                        });
                    }
                } else {
                    UtilsService.Alert().show(resp.message, {type:'danger', autoClose:true, timeout:30000});
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        function createSalesRequest() {
            UtilsService.loader().show();
            OrderService.shipOrder({order_number: vm.commercial_id}).then(function (resp) {
                if(resp.status === 'success') {
                    UtilsService.Alert().show('Shipping process successfully started', {type:'success', autoClose:true, timeout:30000});
                }else{
                    UtilsService.Alert().show(resp.message, {type:'danger', autoClose:true, timeout:30000});
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
            UtilsService.loader().hide();
        }
        
        function handleFilterClick(data) {
            vm.filters = [];
            if(typeof data.order_state === 'object') {
                var filterParam = [];
                for(var state in data.order_state) {
                    if(data.order_state[state] !== undefined && data.order_state[state] === true) {
                        filterParam.push(state);
                    }
                }
                vm.filters.push({
                    field: 'order_state',
                    value: filterParam
                });
            }else if(typeof data.commercial_id !== 'undefined') {
                vm.filters.push({
                    field: 'commercial_id',
                    value: data.commercial_id
                });
            }else if(typeof data.firstname != 'undefined') {
                vm.filters.push({
                    field: 'merchants.firstname',
                    value: data.firstname,
                    partial_match: true
                });
            }else if(typeof data.date_start != 'undefined' || typeof data.date_end != 'undefined') {
                if(typeof data.date_start != 'undefined' && data.date_start.toString().trim().length > 0) {
                    vm.filters.push({
                        field: 'created_date',
                        value : '>=' + data.date_start
                    });
                }
                if(data.date_end.toString().trim().length > 0) {
                    vm.filters.push({
                        field: 'created_date',
                        value : '<=' + data.date_end
                    });
                }
            }else if (typeof data.min_price != 'undefined' || typeof data.min_price != 'undefined' ) {
                if(typeof data.min_price != 'undefined' && data.min_price.toString().trim().length > 0) {
                    vm.filters.push({
                        field: 'total_paid',
                        value : '>=' + data.min_price
                    });
                }
                if(typeof data.max_price != 'undefined' && data.max_price.toString().trim().length > 0) {
                    vm.filters.push({
                        field: 'total_paid',
                        value : '<=' + data.min_price
                    });
                }
            }

            getOrders();
        }

        function handleSearchClick(data) {
            vm.filters = []
            for(var datum in data) {
                vm.filters.push({
                    field: datum,
                    value : data[datum],
                    partial_match:true
                });
            }
            getOrders();
        }

    }]);

}();