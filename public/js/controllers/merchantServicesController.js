/**
 * Created by oluwatobi.dada on 02/03/2017.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('MerchantServiceController', ['$scope', '$timeout', '$routeParams', 'PaidService', 'SharedData',
        'UtilsService', 'Definitions', '$window', '$location','StoreService', function ($scope, $timeout, $routeParams,
        PaidService, SharedData, UtilsService, Definitions, $window, $location, StoreService) {


            var vm = this;
            vm.store_id = $routeParams.store_id;
            vm.settingValueType = Definitions.FIELDTYPESVALUES;
            vm.active_tab = null;
            vm.active_history_tab = null;
            vm.history = [];
            vm.pagination ={};
            vm.Store = SharedData.get();
            vm.allSettings = {};
            vm.storeServices = [];
            vm.unique_services = {};
            vm.service_history =[];
            vm.tabs = {};
            vm.loaded = false;
            vm.loadTabData = loadTabData;
            vm.loadPaidServiceHistroy = loadPaidServiceHistroy;
            vm.settings= [];
            vm.nextPage = function(page) { goToNext(page); };
            vm.onFilterClick = onFilterClick;
            vm.filters = [];

            function onFilterClick(data) {
                var filter = [];
                var payment_modes = [];
                var paid_services = [];
                var condition = '';
                for (var d in data){
                    if (typeof data[d] != 'undefined') {
                        if (d == 'amount'){
                            for (var stype in data[d]) {
                                if (!(stype == 'equal')) {
                                    condition = stype == 'less' ? '< ' : '> ';
                                }
                                filter.push({
                                    field: 'amount',
                                    value: condition + data[d][stype]
                                });
                            }

                        }else if (d == 'duration') {
                            if(data[d].toString().trim().length > 0) {
                                for (var stype in data[d]) {
                                    condition = stype == 'from' ? '>= ' : '<= ';
                                    filter.push({
                                        field: 'duration',
                                        value: condition + data[d][stype]
                                    })                            }
                            }
                        }else if(d == 'paid_by') {
                            if(data[d].toString().trim().length > 0) {
                                filter.push({
                                    field: 'done_by',
                                    value: data[d]
                                })
                            }
                        }else if(d == 'paid_services'){
                            for (var stype in data[d]){
                                if (data[d][stype] === 1){
                                    paid_services.push(stype);
                                }
                            }
                            if (paid_services.length != 0){
                                filter.push({
                                    field: 'paid_service.id',
                                    value: paid_services
                                });
                            }


                        }else if(d == 'payment_date') {
                                for (var stype in data[d]) {
                                    condition = stype == 'from' ? '>= ' : '<= ';
                                    if(data[d][stype].toString().trim().length > 0) {
                                        filter.push({
                                        field: 'payment_date',
                                        value: condition + data[d][stype]
                                    });
                                }
                            }
                        } else if(d  == 'payment_modes') {
                            for (var stype in data[d]){
                                if (data[d][stype] === 1){
                                    payment_modes.push(stype);
                                }
                            }
                            if (payment_modes.length != 0){
                                filter.push({
                                    field: 'payment_history.mode_of_payment_id',
                                    value: payment_modes
                                });
                            }


                        } else if (d == 'payment_reference'){
                            if(data[d].toString().trim().length > 0) {
                                filter.push({
                                    field: 'payment_reference',
                                    value: data[d],
                                    partial_match: true
                                });
                            }
                        }else if(d == 'comment'){
                            if(data[d].toString().trim().length > 0) {
                                filter.push({
                                    field: 'comment',
                                    value: data[d],
                                    partial_match: true
                                });
                            }
                        }
                    }
                }
                vm.filters = filter;
                loadPaidServiceHistroy(vm.active_history_tab);
            }


        if(typeof vm.Store.shop_name == 'undefined') {
            StoreService.getStoreDetail({action:vm.store_id, embed:"verification,settings", fields: "*, verification.*,settings.*"}).then(function(response){
                if(response.status == 'success'){
                    vm.Store = response.data;
                    SharedData.set(response.data, true);
                }else{
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
            }, function (error){

            });
        }

        $timeout(function () {
            display();
        }, 1);

            function goToNext(page) {
                loadPaidServiceHistroy(vm.active_history_tab,page);
            }

        function getStoreServices(store_id, callback) {
            PaidService.getStoreServices({merchant_id:store_id, embed:'paid_service, paid_service_group, paid_service_setting_type, settings'}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS){
                    var data;
                    var resp = response.data.list;
                    for (var i=0;i<resp.length;i++){
                        vm.storeServices.push(resp[i]);
                        data = {
                            "group": resp[i].paid_service_group.name,
                            "plan" : resp[i].paid_service.name,
                            "plan_id": resp[i].paid_service.id,
                            "is_visible": resp[i].paid_service_group.is_visible
                        };
                        vm.tabs[resp[i].paid_service_group.id] = data;
                    }
                    if(typeof callback == 'function') {
                        callback.apply(this);
                    }
                    getUniqueServices();
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }
            })
        }

        function getUniqueServices() {
            for(var i = 0; i < vm.storeServices.length; i++){

                if(!vm.unique_services[vm.storeServices[i].paid_service_group.id] ){
                    vm.unique_services[vm.storeServices[i].paid_service_group.id]=
                        {
                            id:vm.storeServices[i].paid_service_group.id,
                            name:vm.storeServices[i].paid_service_group.name
                        }

                }
            }
        }


        function loadPaidServiceHistroy(id, page, clearFilter) {
                UtilsService.loader().show();
                if(page == null){
                    page = 0;
                }
                if (clearFilter === true){
                    vm.filters = [];
                }
                vm.active_history_tab = id;
                vm.filters.push({
                    field: 'paid_service_group.id',
                    value: parseInt(id)
                });
                PaidService.getStoreServiceHistory({page:page,merchant_id:vm.store_id,filters:JSON.stringify(vm.filters)}).then(function (response) {
                    UtilsService.loader().hide();
                    if(response.status == 'success') {

                   vm.pagination.paging = response.data.paging;
                   vm.pagination.count = response.data.count;
                   vm.pagination.total_count = response.data.total_count;
                   vm.history = response.data.list;
                   vm.loaded = true;
               }else{
                   UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
               }
           },function (error) {

           })

        }


        function loadTabData(group_id) {
            vm.active_tab = group_id;
            vm.data = vm.tabs[group_id];
            vm.settings = [];
            PaidService.getPlanSettings({plan_id:vm.data.plan_id}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS){
                    for (var j=0;j<response.data.list.length;j++){
                        if(response.data.list[j].paid_service_setting_type.value_type_id == Definitions.FIELDTYPESVALUES.RANGE){
                            try{
                                var rangeVal = JSON.parse(response.data.list[j].value);
                                response.data.list[j]['rangeValMin'] = rangeVal[0];
                                response.data.list[j]['rangeValMax'] = rangeVal[1];
                            }catch (e) {
                                response.data.list[j]['rangeValMin'] = response.data.list[j].value;
                                response.data.list[j]['rangeValMax'] = response.data.list[j].value;
                            }
                        }
                        vm.settings.push(response.data.list[j]);

                    }

                }
            });

        }



            function display(){
                getStoreServices(vm.store_id, function () {
                    if(vm.active_tab == null && vm.storeServices.length > 0) {
                        vm.active_tab = vm.storeServices[0].paid_service_group.id;
                        vm.active_history_tab = vm.storeServices[0].paid_service_group.id;

                    }
                    loadTabData(vm.active_tab);
                    loadPaidServiceHistroy(vm.active_history_tab);
                });

            }




    }])



}();