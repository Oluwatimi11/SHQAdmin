/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('OrderController', ['$scope', 'OrderService', '$timeout','$routeParams','$location','UtilsService',
        function($scope, OrderService, $timeout,$routeParams, $location, UtilsService) {
        var vm = this;
        vm.query = '';
        vm.Orders = [];
        vm.suggestiveFilterKeys = ['order', 'store_name', 'store_phone'];
        vm.total_count = 0;
        vm.count = 0;
        vm.pagination = {};
        vm.page_filter_param = $routeParams.param_filter;
        var view_param = {};
        vm.search_params = $location.search();

        if(typeof vm.search_params.to_date != 'undefined') {
            view_param.from_date = vm.search_params.from_date;
            view_param.to_date = vm.search_params.to_date;
        }else{
            view_param.from_date = vm.search_params.from_date;
            view_param.to_date = "";
        }

        vm.filter_params = {fields:'*,order_items.*,address.*,auto_action_date,is_before_sf, merchants.shop_name', embed:'order_items,address,return_delivery, merchants'};

        if(typeof view_param.from_date != 'undefined' && view_param.from_date != null) {
            vm.filter_params.filters = JSON.stringify([{field:'created_date', value: " >=" + view_param.from_date}, {field:'created_date', value: " <=" + view_param.to_date}]);
        }else{
            if(vm.page_filter_param != null) {
                var ref_date = new Date();
                var _date = ref_date.toLocaleDateString() ;// (new Date()).toLocaleDateString();
                var formatted =  formatDateToSqlDate(_date);

                if(vm.page_filter_param == 'all_orders') {
                    vm.filter_params.filter = JSON.stringify([{field:'created_date', value: " >=" + formatted}]);
                }else{
                    vm.filter_params.filter = JSON.stringify([{field:'order_state',value:vm.page_filter_param}, {field:'created_date', value:">=" + formatted}]);
                }
            }
        }

        loadOrders(vm.filter_params);
        vm.filter_params.count = 20;
        vm.onEnterHit = handleFilterClick;
        vm.onFilterClick = handleFilterClick;
        vm.nextPage = function(page) {
            goToNext(page); };
        vm.changePageSize = function (value) {
            vm.filter_params.count = value;
            loadOrders(vm.filter_params);

        };
        function goToNext(page) {
            vm.filter_params.page = page;
                loadOrders(vm.filter_params);
            }



            function handleFilterClick(data, isPartial) {
            var filter = [];
            for(var d in data) {
                if(typeof data[d] != 'undefined') {
                    if(d == 'order_type') {
                        var s = '';
                        if(typeof data[d].R != 'undefined' && data[d].R == true) {
                            s = 'R';
                        }
                        if(typeof data[d].F != 'undefined' && data[d].F == true) {
                            s = 'F';
                        }
                        if(s.length  > 0) {
                            filter.push({
                                field: 'commercial_id',
                                value : s,
                                partial_match:true
                            });

                        }

                        if(typeof data[d].is_digital_goods != 'undefined' && data[d].is_digital_goods == true) {
                            filter.push({
                                field: 'is_digital_goods',
                                value : 1
                            });
                        }

                    }else if(d == 'date_end' || d == 'date_start') {
                        filter.push({
                            field: 'created_date',
                            value: data[d]
                        });
                    }else if(d == 'order_state') {
                        var filter_param = [];
                        for(var x in data[d]) {
                            if(data[d][x]) {
                                filter_param.push(x);
                            }
                        }
                        filter.push({
                            field: 'order_state',
                            value : filter_param
                        });
                    }else{
                        if(typeof isPartial != 'undefined' && isPartial) {
                            filter.push({
                                field: d,
                                value : data[d],
                                partial_match:true
                            });
                        }else {
                            filter.push({
                                field: d,
                                value : data[d]
                            });
                        }

                    }
                }
            }
            vm.filter_params.filter = JSON.stringify(filter);
            vm.Orders = [];
            loadOrders(vm.filter_params);
        }
        
        function loadOrders(params) {
            UtilsService.loader().show();
            $timeout(function(){
                OrderService.getOrders(params).then(function(data){
                    UtilsService.loader().hide();
                    vm.Orders = [];
                    if(data.status == 'success') {
                        data.data.list.forEach(function(v) {
                            vm.Orders.push(v);
                        });
                        vm.total_count = data.data.total_count;
                        vm.count = data.data.count;
                        vm.pagination.paging = data.data.paging;
                        vm.pagination.count = data.data.count;
                        vm.pagination.total_count = data.data.total_count;
                    }else{ 
                        if(typeof data.access_status != 'undefined' && typeof data.access_status != 'access_denied') {
                            UtilsService.Alert().show(data.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(data.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                    
                }, function (reject) {
                    UtilsService.loader().hide();
                });
            }, 5);
        }
        
    }]);

}();