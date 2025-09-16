/**
 * Created by Omowunmi Ekun on 5/7/20.
 */

'use strict'
!function() {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('WeightController',['$scope','$route', '$routeParams','$location','$timeout','UtilsService','WeightService', 'StoreService','ProductService','WeightCache', '$window', 
    function ($scope, $route, $routeParams, $location, $timeout,UtilsService, WeightService, StoreService, ProductService,WeightCache, $window) {
        var vm = this;

        var ENTITY_TYPES = {
            WEIGHT: {
                id:1,
                name: 'weight'
            },
            MERCHANT: {
                id:2,
                name: 'merchants',
                embed: 'merchant'
            },
            PRODUCT: {
                id:3,
                name: 'products',
                embed: 'product'
            }
        };
        var DEF_ENTITYID = 23344;
        vm.query = {};
        vm.addFee = addFee;
        vm.updateFee = updateFee;
        vm.onFilterClick = handleFilterClick;
        vm.fromselectedWeight;
        vm.toselectedWeight;
        vm.allowEditing = false;
        vm.fromDelete = false;
        vm.weightIndex;
        vm.Fee;
        vm.selectedWeight = 0;
        vm.suggestiveFilterKeys = ['email', 'store_name', 'merchant_id','status'];
        vm.suggestiveProductFilterKeys = ['product_name', 'product_id','sku','status','weight_min_fee','weight_max_fee'];
        vm.entity_type = typeof $routeParams.entity_type == 'undefined' ? 'weight' : $routeParams.entity_type;
        vm.route_entity_type_id = typeof $routeParams.entity_type_id == 'undefined' ? '' : $routeParams.entity_type_id;
        vm.route_entity_type_name = typeof $routeParams.entity_type_name == 'undefined' ? '' : $routeParams.entity_type_name;
        vm.weights;
        vm.current_merchant;
        vm.stores;
        vm.products;
        vm.product_charge;
        vm.weightsCopy;
        vm.preMerchantFilter = true;
        vm.param_filter = {
            count: 20
        };
        vm.pagination = {
            paging:0,
            count:0,
            total_count:0
        };
        vm.locationurl = $location.$$url;

        vm.changePageSize = function (value) {
            vm.param_filter.count = value;
            vm.weights = [];
            loadWeights(vm.param_filter);
        };
        vm.nextPage = function(page) {
            vm.param_filter.page = page;
            vm.weights = [];
            loadWeights(vm.param_filter);
        };

        $timeout(function(){
            vm.isDisabled(0);
            var filters = [];
            switch (vm.entity_type){
                case ENTITY_TYPES.WEIGHT.name:
                    filters = getEntityFilter(filters, ENTITY_TYPES.WEIGHT.id);
                    break;
                case ENTITY_TYPES.MERCHANT.name:
                    filters = getEntityFilter(filters, ENTITY_TYPES.MERCHANT.id,vm.route_entity_type_id);
                    vm.param_filter.embed = ENTITY_TYPES.MERCHANT.embed;
                    break;
                case ENTITY_TYPES.PRODUCT.name:
                    filters = getEntityFilter(filters,ENTITY_TYPES.PRODUCT.id);
                    vm.param_filter.embed = ENTITY_TYPES.PRODUCT.embed;
                    break;
                default:
                    filters = getEntityFilter(filters,ENTITY_TYPES.WEIGHT.id);
                    break;
            }
            vm.param_filter.filters = JSON.stringify(filters);
            loadWeights(vm.param_filter);
        }, 10);

        function getEntityFilter(filters,entity_type_id, entity_id){
            filters.push({
                field: 'entity_type_id',
                value: entity_type_id
            });
            if(entity_id){
                filters.push({
                    field:'entity_id',
                    value: entity_id
                });
            }
            else{
                if(vm.entity_type !== 'weight'){
                    vm.param_filter.group_by = 'entity_id';
                }
            }
            return filters;
        }
        function loadWeights(params, callback){
            UtilsService.loader().show();
            WeightCache.removeAll();
                WeightService.getWeights(params).then(function(response){
                    vm.weights = [];
                    vm.stores = [];
                    vm.products = [];
                    vm.product_charge = [];
                    if(response.data.list.length > 0 && vm.entity_type !== ENTITY_TYPES.WEIGHT.name){
                        for(var i = 0; i < response.data.list.length; i++) {
                            if(vm.entity_type == ENTITY_TYPES.MERCHANT.name) {
                                vm.stores.push(response.data.list[i].merchant);
                            }
                            else if(vm.entity_type == ENTITY_TYPES.PRODUCT.name) {
                                response.data.list[i].product.weight_fee_charge = parseInt(response.data.list[i].charge);
                                vm.products.push(response.data.list[i].product);
                                vm.product_charge.push(response.data.list[i]);
                            }
                        }
                    }
                    vm.weights = response.data.list;
                    pagination(response);
                    vm.weights.forEach(function(weight) {
                        weight.charge = parseInt(weight.charge);
                        weight.from = parseInt(weight.from);
                        weight.to = parseInt(weight.to);
                    });
                    vm.weightsCopy = angular.copy(vm.weights);
                    if(typeof callback == 'function') {
                        callback();
                    }
                    UtilsService.loader().hide();
                },
                function (reject) {
                    UtilsService.loader().hide();
                })
        }

        vm.loadStores = function (params) {
                StoreService.getAllByFilter(params).then(function (response) {
                    UtilsService.loader().hide();
                    vm.stores = [];
                    if(response.status == 'success') {
                        pagination(response);
                        if(response.data.list.length > 0) {
                            for(var i = 0; i < response.data.list.length; i++) {
                                vm.stores.push(response.data.list[i]);
                            }
                        }
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                          UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:10000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:10000});
                        }
                    }
                }, function (error) {
                    UtilsService.Alert().show(error, {type:'danger', autoClose:true, timeout:10000});
                });
        }

        vm.loadProducts = function (params) {
                ProductService.getProducts(params).then(function(response){
                    UtilsService.loader().hide();
                    vm.products = [];
                    if(response.status === "success") {
                        if(response.data.list.length > 0) {
                            vm.product_charge = [];
                            for(var i = 0; i < response.data.list.length; i++) {
                                if(response.data.list[i].weight_fees.length > 0){
                                    response.data.list[i].weight_fee_charge = parseInt(response.data.list[i].weight_fees[0].charge);
                                } else{
                                    response.data.list[i].weight_fee_charge = 0
                                    response.data.list[i].new_weight = true;
                                }
                                vm.products.push(response.data.list[i]);
                                if(response.data.list[i].weight_fees.length > 0){
                                    vm.product_charge.push(response.data.list[i].weight_fees[i]);
                                }
                            }
                        }
                        pagination(response);
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:10000});
                    }
                }, function() {
                    UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:10000});
                });
        }

        vm.isDisabled = function (index){
            return vm.weightIndex !== index;
        }

        vm.editWeight =function (index,weight){
             var changeParam = {};
             var param_id = "";
                if(vm.weightIndex === index){
                    vm.allowEditing = !vm.allowEditing;
                }
                else if (vm.fromDelete){
                    vm.allowEditing = false;
                } else {
                    vm.allowEditing = true;
                }
                vm.isDisabled(index);
                if(vm.allowEditing === false) {
                    if(vm.entity_type !== ENTITY_TYPES.PRODUCT.name) {
                            if(vm.weightsCopy[index].charge !== weight.charge){
                                changeParam.charge = weight.charge;
                            }
                            if(vm.weightsCopy[index].from !== weight.from){
                                changeParam.from = weight.from;
                            }
                            if(vm.weightsCopy[index].to !== weight.to){
                                changeParam.to = weight.to;
                            }
                     } else {
                         if(vm.weightsCopy[index].product.weight_fee_charge !== weight.weight_fee_charge){
                            changeParam.charge = weight.weight_fee_charge;
                         }
                     }
                     if(vm.fromDelete){
                        changeParam.is_active = parseInt(weight.is_active);
                        }
                     if(Object.entries(changeParam).length > 0){
                         if(vm.entity_type == ENTITY_TYPES.PRODUCT.name){
                            param_id = vm.weightsCopy[index].id;
                             changeParam.entity_type_id =  vm.weightsCopy[index].entity_type_id;
                             if(weight.new_weight){
                                 addFee(weight);
                             } else {
                                updateFee(changeParam, param_id);
                             }
                         } else {
                            changeParam.entity_type_id = weight.entity_type_id;
                            changeParam.entity_id = weight.entity_id;
                            param_id = weight.id;
                            updateFee(changeParam, param_id);
                         }
                         vm.weightIndex = index;
                     }
                     else{
                        vm.allowEditing = true;
                        vm.cancelEdit(index,weight);
                     }
                }
                else{
                    vm.weightIndex = index;
                }
        }

        function addFee(entity_id) {
            var params = {};
            if(vm.fromselectedWeight){
                params.from = vm.fromselectedWeight;
            }
            if(vm.toselectedWeight){
                params.to = vm.toselectedWeight;
            }
            if(vm.Fee){
                params.charge = vm.Fee;
            }
            //use a loop and set the entitytype id 
            // for(var entity_type in ENTITY_TYPES){
            //     console.log('here',entity_type,vm.entity);
            //     if(vm.entity_type == ENTITY_TYPES[entity_type].name) {
            //         params.entity_type_id = ENTITY_TYPES[entity_type].id;
            //     }
            //     if(vm.entity_type == ENTITY_TYPES.PRODUCT){
            //         params.charge = entity_id.weight_fee_charge;
            //     }
            // }
            if(vm.entity_type == ENTITY_TYPES.WEIGHT.name){
                params.entity_type_id = ENTITY_TYPES.WEIGHT.id;
            }
            else if(vm.entity_type == ENTITY_TYPES.MERCHANT.name){
                params.entity_type_id = ENTITY_TYPES.MERCHANT.id;
            }
            else if(vm.entity_type == ENTITY_TYPES.PRODUCT.name){
                params.entity_type_id = ENTITY_TYPES.PRODUCT.id;
                params.charge = entity_id.weight_fee_charge;
            }
            else {
                params.entity_type_id = ENTITY_TYPES.WEIGHT.id;
            }
            if(entity_id){
                if(vm.entity_type !== ENTITY_TYPES.PRODUCT.name){
                    params.entity_id = entity_id;
                }else{
                    params.entity_id = entity_id.entity_id;
                }
                var filters = [];
                if(params.entity_type_id == ENTITY_TYPES.MERCHANT.id){
                    filters = getEntityFilter(filters,ENTITY_TYPES.MERCHANT.id,entity_id);
                } 
                if (filters.length > 0){
                    vm.param_filter.filters = JSON.stringify(filters);
                }
            }
            else{
                if(!(vm.entity_type == ENTITY_TYPES.PRODUCT.name && !entity_id)){
                    params.entity_id = DEF_ENTITYID;
                }
            }
                UtilsService.loader().show();
                WeightService.createWeight(params).then(function (response) {
                    if(response){
                        if(response.status == "success") {
                            UtilsService.Alert().show("Weight was Created successfully.", {
                                type: 'success',
                                autoClose: true,
                                timeout: 10000
                            });
                            vm.weightIndex = undefined;
                            UtilsService.loader().hide();
                            $window.location.reload();
                            loadWeights(vm.param_filter);
                        } else {
                            UtilsService.Alert().show("An Error Occured: "+ response.message.message, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 10000
                            });
                            UtilsService.loader().hide();
                        }
                    } else {
                        UtilsService.Alert().show("An Error Occured: please check your connection and try again", {
                            type: 'danger',
                            autoClose: true,
                            timeout: 10000
                        });
                        UtilsService.loader().hide();
                    }
                });
        }

        function updateFee(weight, param_id){
            if(param_id) {
                var params = {};
                var filters = [];
                params = weight;
                params.param_id = parseInt(param_id);
                UtilsService.loader().show();
                WeightService.updateWeight(params).then(function(response) {
                    if(response) {
                        if(response.status == 'success'){
                            if(params.entity_type_id == ENTITY_TYPES.WEIGHT.id){
                                filters = getEntityFilter(filters, ENTITY_TYPES.WEIGHT.id);
                                //  $window.location.reload();
                            }
                            else if(params.entity_type_id == ENTITY_TYPES.MERCHANT.id){
                                filters = getEntityFilter(filters, ENTITY_TYPES.MERCHANT.id,  vm.route_entity_type_id)
                            }
                            else if(params.entity_type_id == ENTITY_TYPES.PRODUCT.id){
                              filters = getEntityFilter(filters, ENTITY_TYPES.PRODUCT.id)
                            }
                            UtilsService.Alert().show("Weight was Updated successfully.", {
                                type: 'success',
                                autoClose: true,
                                timeout: 10000
                            });
                            vm.weightIndex = undefined;
                            vm.isDisabled(0);
                        } else {
                            UtilsService.Alert().show("Weight Error: "+ [[response.message.message]] +", please try again", {
                                type: 'danger',
                                autoClose: true,
                                timeout: 10000
                            });
                        }
                       
                    } else {
                        UtilsService.Alert().show("An Error Occured", {
                            type: 'danger',
                            autoClose: true,
                            timeout: 10000
                        });
                    }
                    if(vm.entity_type == ENTITY_TYPES.MERCHANT.name || vm.entity_type == ENTITY_TYPES.PRODUCT.name ){
                        // $window.location.reload();
                    }
                    vm.param_filter.filters = JSON.stringify(filters);
                    loadWeights(vm.param_filter);
                },function (reject){
                    UtilsService.loader().hide();
                    UtilsService.Alert().show("Weight Error:"+ reject +", please try again", {
                        type: 'danger',
                        autoClose: true,
                        timeout: 10000
                    });
                }
                );
            }
            else {
                UtilsService.Alert().show("Weight Error: Invalid Weight", {
                    type: 'danger',
                    autoClose: true,
                    timeout: 10000
                });
            }
        }

        vm.changeWeightStatus = function (index,weight) {
            if(parseInt(weight.is_active) == 0){
                weight.is_active = 1;
            }else {
                weight.is_active = 0;
            }
            vm.fromDelete = true;
            vm.editWeight(index,weight);
        }

        vm.cancelEdit =function (index,weight){
            vm.weightIndex = undefined;
            weight = vm.weightsCopy[index];
            vm.isDisabled(0);
            vm.allowEditing = !vm.allowEditing;
        }

        vm.hasWeight = function (entity_type){
            if(vm.preMerchantFilter == true){
                return true;
            } else {
                if(vm.entity_type == ENTITY_TYPES.MERCHANT.name){
                    if(entity_type.weight_fees.length > 0){
                        return true;
                    } else {
                        return false;
                    }
                }
                if(vm.entity_type == ENTITY_TYPES.PRODUCT.name){
                    if(entity_type.weight_fee_charge){
                        return true;
                    } else {
                        return false;
                    }
                }
            }
        }

        function pagination(params){
            vm.pagination.paging = params.data.paging;
            vm.pagination.count = params.data.count;
            vm.pagination.total_count = params.data.total_count;
        }

        vm.openMerchantWeight = function (merchant) {
            vm.weights = [];
            vm.current_merchant = merchant;
            var filters = [];
            filters = getEntityFilter(filters, ENTITY_TYPES.MERCHANT.id, vm.current_merchant.merchant_id);
            vm.param_filter.filters = JSON.stringify(filters);
            vm.param_filter.embed = ENTITY_TYPES.MERCHANT.embed;
            $location.path('/weight_fee/merchants/'+vm.current_merchant.merchant_id);
            loadWeights(vm.param_filter);
        }

        function openMerchantWeightModal(merchant) {
            vm.weights = [];
            vm.current_merchant = merchant;
            var filters = [];
            
            filters = getEntityFilter(filters, ENTITY_TYPES.MERCHANT.id, vm.current_merchant.merchant_id);
            vm.param_filter.filters = JSON.stringify(filters);
            loadWeights(vm.param_filter);
            UtilsService.Modal().show("views/modal-templates/add_merchant-weight.html", {
                title:"View or Add Weight",
                mscope: vm,
                showDefaultButtons: true,
                buttons:[{
                    name:'proceed',
                    label:'proceed',
                    onClick:function () {
                        $location.path('/weight_fee/merchants');
                        UtilsService.Modal().close();
                    }
                }]
            });
            }

        function handleFilterClick(data){
            UtilsService.loader().show();
            var isStatus = false;
            var isRange = false;
            var filter = [];
            for (var d in data){
                if(d =='store_name') {
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'shop_name',
                            value: data[d],
                            partial_match: true
                        });
                    }
                }
                else if(d == 'weight_max') {
                    isRange = true;
                    var condition = '<=';
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: '`to`',
                            value : ""+ condition + data[d],
                        });
                    }
                }
                else if (d == 'weight_min'){
                    isRange = true;
                    var condition = '>=';
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: '`from`',
                            value : ""+ condition + data[d],
                        });
                    }
                }
                else if(d == 'status') {
                    isStatus = true;
                    var statuses = [];
                    if(data[d].enabled == true){
                        statuses.push(1);
                    }
                    if(data[d].disabled == true){
                        statuses.push(0);
                    }
                    filter.push({
                        field: 'is_active',
                        value : statuses
                    });
                }
                else if(d== 'email'){
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'email',
                            value: data[d],
                            partial_match: true
                        });
                    }
                }
                else if( d == 'merchant_id') {
                    if(data[d].toString().trim().length > 0) {
                        var ids = data[d].split(',');
                            filter.push({
                                field: 'merchant_id',
                                value: ids,
                                partial_match: false
                            });
                    }
                }
                else if(d== 'product_id'){
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'entity_id',
                            value: data[d]
                        });
                    }
                }
                else if( d == 'product_name') {
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'name',
                            value: data[d],
                            partial_match: true
                        });
                    }
                }
                else if( d == 'sku'){
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'sku',
                            value: data[d],
                            partial_match: true
                        });
                }
                }
                else if(d == 'weight_min_fee' || d == 'weight_max_fee') {
                    isRange = true;
                    var condition = d == 'weight_max_fee' ? '<=' : '>=';
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: 'fee',
                            value : ""+ condition + data[d]
                        });
                    }
                }
                else if(d == 'weight_max') {
                    var condition = '<=';
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: '`to`',
                            value : ""+ condition + data[d],
                        });
                    }
                }
                else if (d == 'weight_min'){
                    var condition = '>=';
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: '`from`',
                            value : ""+ condition + data[d],
                        });
                    }
                }
                else {
                    if(data[d].toString().trim().length > 0) {
                        filter.push({
                            field: d,
                            value: data[d]
                        });

                    }
                }
            }
            vm.param_filter = {
                count: 20
            };
            vm.preMerchantFilter = false;
            if(vm.entity_type == ENTITY_TYPES.WEIGHT.name || vm.entity_type == ''){
                filter = getEntityFilter(filter, ENTITY_TYPES.WEIGHT.id);
                vm.param_filter.filters = JSON.stringify(filter);
                loadWeights(vm.param_filter);
            }
            if(isStatus || isRange){
                if(vm.entity_type == ENTITY_TYPES.MERCHANT.name) {
                    filter = getEntityFilter(filter, ENTITY_TYPES.MERCHANT.id,vm.route_entity_type_id);
                    vm.param_filter.embed = ENTITY_TYPES.MERCHANT.embed;
                }
                else if(vm.entity_type == ENTITY_TYPES.PRODUCT.name){
                    filter = getEntityFilter(filter,ENTITY_TYPES.PRODUCT.id);
                    vm.param_filter.embed = ENTITY_TYPES.PRODUCT.embed;
                    vm.param_filter.group_by = 'entity_id';
                }
                vm.param_filter.filters = JSON.stringify(filter);
                loadWeights(vm.param_filter);
            } else{
                if(filter.length > 0 && ((vm.entity_type !== ENTITY_TYPES.WEIGHT.name) || (vm.entity_type !== ENTITY_TYPES.WEIGHT.name))){
                    vm.param_filter.embed = 'weight_fees';
                    if(vm.entity_type == ENTITY_TYPES.MERCHANT.name){
                        vm.param_filter.filters =  JSON.stringify(filter);
                        vm.stores = [];
                        vm.loadStores(vm.param_filter);
                    }
                    else if(vm.entity_type == ENTITY_TYPES.PRODUCT.name) {
                        vm.param_filter.filter =   filter;
                        vm.products = [];
                        vm.loadProducts(vm.param_filter);
                    }
                }
                else{
                    var filters = [];
                    if(vm.entity_type == ENTITY_TYPES.MERCHANT.name){
                        filters = getEntityFilter(filters, ENTITY_TYPES.MERCHANT.id ,vm.route_entity_type_id);
                        vm.param_filter.embed = ENTITY_TYPES.MERCHANT.embed;
                    }
                    else if(vm.entity_type == ENTITY_TYPES.PRODUCT.name) {
                        filters = getEntityFilter(filters, ENTITY_TYPES.PRODUCT.id);
                        vm.param_filter.embed = ENTITY_TYPES.PRODUCT.embed;
                    }
                    vm.param_filter.filters = JSON.stringify(filters);
                    loadWeights(vm.param_filter);
                }
            }
        }
    }]);
}();