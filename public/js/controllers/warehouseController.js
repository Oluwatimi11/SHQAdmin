/**
 * Created by akin.akindolani on 7/21/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('WarehouseController', ['$scope','$location','$timeout','$routeParams','ConsignmentService','SharedData','UtilsService','Definitions','ProductService','ConsignmentCache', function($scope,$location, $timeout, $routeParams, ConsignmentService, SharedData, UtilsService, Definitions, ProductService, ConsignmentCache) {
        var vm = this;

        vm.Store = {};
        vm.stocklist_size = 20;
        vm.batches = [];
        vm.page = 0;
        vm.page_number = 0;
        vm.current_page = 0;


        vm.query = {};
        vm.pagination = {
            paging: {next: vm.stocklist_size, prev:0}
        };
        
        vm.products = [];
        vm.param_filter = {
            limit:20
        };
        vm.filter_params = {
            count:20
        };
        vm.offset = 0;
        vm.total = 0;
        vm.order_by = 't.created_at desc';
        vm.batch_type = typeof $routeParams.batch_type == 'undefined' ? 'products' : $routeParams.batch_type;
       // alert($routeParams.page); // You can do a switch to know the page you are viewing. @tunbola

        $timeout(function () {
            UtilsService.loader().show();
            if(vm.batch_type == 'products') {
                loadProducts(vm.filter_params);
            }else{
                loadConsignment(vm.batch_type, {offset: vm.offset, limit: vm.stocklist_size});
            }
        }, 10);

        vm.loadNext = function (page) {
            vm.filter_params.page = page;
            loadProducts(vm.filter_params);
        };

        vm.changeSizeOfProducts = function (count) {
            vm.filter_params.count = count;
            loadProducts(vm.filter_params);
        };

        vm.changePageSize = function (value) {
            vm.param_filter.limit = value;
            loadConsignment(vm.batch_type, vm.param_filter);
        };

        vm.loadNextConsignment = function (page) {
            var selected_page = page * vm.param_filter.limit;
            vm.current_page = page;
            vm.param_filter.offset = (selected_page > vm.total ) ?vm.total:selected_page;
            loadConsignment(vm.batch_type, vm.param_filter);
        };

        vm.onProductFilterClick = onProductFilterClick;
        vm.onConsignmentFilterClick = onConsignmentFilterClick;

        function onProductFilterClick(data) {
            vm.filter_params.filter = extractFilter(data);
            loadProducts(vm.filter_params);
        }
        
        vm.getPaginationRange = function () {
            return new Array(vm.page_number);
        };

        function extractFilter(data) {
            var filter = [];
            for(var d in data) {
                if(typeof data[d] != 'undefined') {
                    if(d == 'date_created_from' || d == 'date_created_to') {
                        var condition = d == 'date_created_to' ? '<=' : '>=';
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'created_at',
                                value : condition + '' + data[d] //Force it to type string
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
                    }else if(d == 'shop_name') {
                        if(data[d].toString().trim().length > 0) {
                            filter.push({
                                field: 'merchant.shop_name',
                                value : data[d],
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
                        var ignores = ['batch_status'];
                        if(ignores.indexOf(d) < 0 && data[d].toString().trim().length > 0) {
                            filter.push({
                                field: d,
                                value : data[d]
                            });
                        }

                    }
                }
            }
            return filter;
        }

        function onConsignmentFilterClick(data) {
            var filter = (data);
            for(var d in data) {
                if('batch_status' in data) {
                    filter.status = data.batch_status;
                    delete filter.batch_status;
                }else{
                    filter[d] = data[d];
                }
            }

            filter.offset = 0;
            vm.page_number = 0;
            filter.limit = vm.param_filter.limit;
            vm.param_filter = filter;

            loadConsignment(vm.batch_type, filter);
        }

        function loadProducts(param) {
            if(typeof param.filter == 'undefined') {
                param.filter = [];
            }
            param.filter.push({
                field: 'fulfilment_type',
                value : Definitions.Products.FulfilmentTypes.CWK
            });
            param.filter.push({
                field: 'qty',
                value : ' >0'
            });

            ProductService.getProducts(param).then(function(response) {
                vm.isInfiniteScrollBusy = false;
                vm.products = [];
                if(response.status == 'success') {
                    for(var d in response.data.list) {
                        vm.products.push(response.data.list[d]);
                    }
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;

                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', timeout:30000, autoClose: true});
                }
                UtilsService.loader().hide();

            }, function(error){
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }

        function loadConsignment(type,param) {
            ConsignmentService.getBoundList( type, param).then(function(response){
                vm.batches = [];
                if(response.status == 'success') {
                    if(response.data.batches) {
                        for(var i = 0; i < response.data.batches.length; i++) {
                            vm.batches.push(response.data.batches[i]);
                        }
                        vm.total = response.data.total;
                        vm.offset = response.data.offset;
                        vm.limit = response.data.limit;
                        vm.page_number = Math.ceil(vm.total / vm.param_filter.limit);
                    }else{
                        vm.batches.push(response.data);
                        vm.total = 1;
                        vm.page_number = 1;
                    }
                }else{
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
                UtilsService.loader().hide();
            }, function (error) {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        }
    }]);

}();