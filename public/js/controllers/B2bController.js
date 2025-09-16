'use strict';
!function(){
    var app = angular.module('ShqAdmin.controllers');
    app.controller('B2bController', ['UtilsService', 'OrderService', 'Definitions', function(UtilsService, OrderService, Definitions) {
        var vm = this;
        vm.view = 'orders';
        vm.suggestiveFilterKeys = ['order', 'store_name', 'store_phone'];
        vm.qeury = '';
        vm.total_count = 0;
        vm.count = 0;
        vm.pagination = {};
        vm.orders = {};
        vm.styling = {
            orderBtn: 'btn-primary',
            shipmentBtn: 'btn-default',
            orderColor: '#FFF',
            shipmentColor: '#222'
        };
        vm.filters = [];
        vm.orderParams = {fields:'*,order_items.*,address.*,auto_action_date,is_before_sf, merchants.shop_name, merchants.email, merchants.firstname, merchants.lastname', embed:'order_items,address,return_delivery, merchants'};
        vm.orders = getOrders();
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

        function getOrders () {
            UtilsService.loader().show();
            vm.filters.push({
                field: 'type_id',
                value: 2
            })
            vm.orderParams.filters = JSON.stringify(vm.filters);
            OrderService.getOrders(vm.orderParams).then(function(resp) {
                if(resp.status == "success") {
                    vm.orders = resp.data.list;
                    vm.total_count = resp.data.total_count;
                    vm.count = resp.data.count;
                    vm.pagination.paging = resp.data.paging;
                    vm.pagination.count = resp.data.count;
                    vm.pagination.total_count = resp.data.total_count;
                    UtilsService.loader().hide();
                } else {
                    UtilsService.loader().hide();
                    UtilsService.Alert().show(resp.message,  {type:'danger', autoClose:true, timeout:30000});
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        vm.loadContent = function(view) {
            UtilsService.loader().show();
            vm.view = view;
            switch(view) {
                case 'orders' :
                    vm.styling.customerBtn = 'btn-primary';
                    vm.styling.merchantBtn = 'btn-default';
                    vm.styling.customerColor = '#FFF';
                    vm.styling.merchantColor = '#222';
                    break;
                default:
                    vm.styling.customerBtn = 'btn-default';
                    vm.styling.merchantBtn = 'btn-primary';
                    vm.styling.customerColor = '#222';
                    vm.styling.merchantColor = '#FFF';
            }
            UtilsService.loader().hide();
        };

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
            UtilsService.loader().show();
            vm.filters = []
            for(var datum in data) {
                vm.filters.push({
                    field: datum,
                    value : data[datum],
                    partial_match:true
                });
            }
            getOrders()
            UtilsService.loader().hide();
        }
    }]);
}();