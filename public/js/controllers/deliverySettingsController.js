/**
 * Created by tunbola.ogunwande on 21/07/2016.
 */

'use strict';

!function() {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('DeliverySettingsController',['$scope','$timeout','$routeParams','DeliverySettingsService','StoreDeliveryCache','UtilsService','SharedData','StoreService',
        function($scope, $timeout, $routeParams, DeliverySettingsService, StoreDeliveryCache, UtilsService, SharedData,StoreService){
        var vm = this;
        vm.store_id = $routeParams.store_id;
        vm.Store = SharedData.get();
            
        vm.allowed_states_count = 0;
        vm.show_add_state = false;
        vm.add_state_value = '';
        vm.store_rates = {};
        vm.allowed_states = {};
        vm.allowed_zones = {};
            

        if(typeof vm.Store.shop_name == 'undefined') {
            StoreService.getStoreDetail({action:vm.store_id, embed:"verification", fields: "*, verification.*"}).then(function(response){
                if(response.status == 'success') {
                    vm.Store = response.data;
                    SharedData.set(response.data);
                }else{
                    //Alert(error message);
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
            }, function (error) {

            });
        }
        DeliverySettingsService.getStoreRates({store_id: vm.store_id }).then(function(response){
            //response.data.states
            if(response.status == 'success'){
                vm.store_rates = response.data;
                var zone_settings =  vm.store_rates.zone_setting;
                for(var key in zone_settings){
                    if(!zone_settings.hasOwnProperty(key) || zone_settings[key].zone == null) continue;
                    vm.allowed_zones[zone_settings[key].zone_id] = true;
                    vm.allowed_states[zone_settings[key].zone.state_id] = true;
                }
                vm.allowed_states_count = Object.keys(vm.allowed_states).length;
            }


        }, function(response){});

        vm.renderZones = function(state_id) {
            vm.store_rates.states[state_id].rendered = typeof vm.store_rates.states[state_id].rendered == 'undefined' || !vm.store_rates.states[state_id].rendered;
        };

        vm.showAddState = function(){
            vm.show_add_state = true;
        }


        vm.addDeliveryState = function(){
            vm.allowed_states[vm.add_state_value] = true;
            var zones = vm.store_rates.rates[1][vm.add_state_value]
            for (var zone_id in zones){
                vm.allowed_zones[zone_id] = true;
                vm.toggleDeliveryZone(zone_id);
            }
            vm.allowed_states_count = Object.keys(vm.allowed_states).length;
        }
        vm.removeDeliveryState = function(state_id){
            delete vm.allowed_states[state_id];

            for(var key in vm.store_rates.zone_setting){
                if(!vm.store_rates.zone_setting.hasOwnProperty(key) || vm.store_rates.zone_setting[key].zone == null || vm.store_rates.zone_setting[key].zone.state_id != state_id) continue;
                if(!vm.allowed_states[vm.store_rates.zone_setting[key].zone.state_id]){
                    delete vm.store_rates.zone_setting[key];
                    vm.allowed_zones[key] = false;

                }
            }
            vm.allowed_states_count = Object.keys(vm.allowed_states).length;

        }
        vm.toggleDeliveryZone = function(zone_id){
            if(vm.allowed_zones[zone_id]){
                vm.store_rates.zone_setting[zone_id]={};
                vm.store_rates.zone_setting[zone_id].merchant_id = vm.store_id;
                vm.store_rates.zone_setting[zone_id].zone_id = zone_id;
                vm.store_rates.zone_setting[zone_id].free_shipping = 0;
                vm.store_rates.zone_setting[zone_id].pay_on_delivery = 0;
                var zone_to_add = vm.store_rates.zones[zone_id];
                vm.store_rates.zone_setting[zone_id].zone = zone_to_add;
            }
            else{

                delete vm.store_rates.zone_setting[zone_id];
            }
        }

        vm.saveStoreRates = function(){
            DeliverySettingsService.saveStoreRates(
                {   store_id: vm.store_id, zone_settings: vm.store_rates.zone_setting,
                    rates:vm.store_rates.rates,
                    can_customize: vm.store_rates.can_customize,
                    is_custom_rate:vm.store_rates.merchant_info.is_custom_rate,
                    has_free_shipping_badge:vm.store_rates.merchant_info.has_free_shipping_badge }).then(function(response){
                //response.data.states
                if(response.status == 'success'){
                    StoreDeliveryCache.removeAll();

                    UtilsService.Modal().show('views/modal-templates/shq_info_modal.html',
                        {title:"Delivery Settings",showDefaultButtons:false, buttons:[
                        {label:'Reload Page', class:'btn-danger',name:'reload', onClick:function(param) { alert(param.data + " for reload")}}
                        ,{label:'OK',name:'logout', onClick:function(param) {
                                location.reload();
                            }}
                    ]});
                    //location.reload();

                }else{
                    if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                        UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                    }else{
                        UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                    }
                }
            }, function(response){});
        };

        vm.setBulkPOD = function (status){
            var statusValue = (status == "enable") ? true : false;
            UtilsService.Modal().show('views/modal-templates/pod_info_modal.html',
            {
                title:"POD Settings",
                showDefaultButtons:false,
                buttons:[
                    {
                        label:'Update Settings',
                        class:'btn-info',
                        name:'update',
                        onClick:function() {
                            UtilsService.loader();
                            for(var key in vm.store_rates.zone_setting) {
                                vm.store_rates.zone_setting[key].pay_on_delivery = statusValue;
                            }
                            vm.saveStoreRates();
                        }
                    },
                    {
                        label:'Cancel',
                        name:'close',
                        class: 'btn-danger',
                        onClick:function() {
                            UtilsService.Modal().close();
                        }
                    }
                ]
            });
        };


        //vm.states = ''



    }])

}();