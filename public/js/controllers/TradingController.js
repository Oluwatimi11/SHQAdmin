/**
 * Created by akin.akindolani on 6/8/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('TradingController', ['$scope','OrderService', '$timeout','StatsService','UtilsService','TradingService','MerchantService','$location',
        function($scope, OrderService, $timeout,StatsService,UtilsService, TradingService,MerchantService,$location) {
            var vm = this;
            vm.cardItems = [];
            vm.cardItemsMediun = [];
            vm.paneItemsMedium = [];

            var ref_date = new Date();
            var _date = ref_date.toLocaleDateString() ;
            var formatted =  formatDateToSqlDate(_date);
            var view_param = {};
            var date_timestamps = {};
            var card_dates = '';


            vm.search_params = $location.search();
            if(typeof vm.search_params.view != 'undefined') {
                var temp_date = SubtractDaysFromDate((new Date()), vm.search_params.view);
                date_timestamps.from_date = temp_date.getTime();
                date_timestamps.to_date = ref_date.getTime();
                view_param.from_date = formatDateToSqlDate(temp_date.toLocaleDateString());
                view_param.to_date = formatted;
                vm.selected_view = vm.search_params.view;
                card_dates = "?from_date="+view_param.from_date + "&to_date=" + view_param.to_date;
            }else{
                view_param.from_date = formatted;
                date_timestamps.from_date = ref_date.getTime();
                vm.selected_view = vm.search_params.view;
                card_dates = "?from_date="+view_param.from_date;
            }


            var category = UtilsService.getAuthUserCategories();
            var premiumTranslation = {
                active_merchant : {text:'Received new orders (last 3 months)', title: 'Active Sellers'},
                classification_classic : {text:'Total registered merchants currently listing on Konga', title:'Classic Stores'},
                classification_premium : {text:'Total stores with N1M in sales in the last 3 months',title: 'Premium Stores'},
                registered : {text:' Stores Pending NMO', title:'New Stores', appendCount:true},

                accepted : {text: ' Total Orders', title: 'Orders Pending Shipping', appendCount:true},
                all_orders : {text: ' Total Orders', title: 'Total Orders in 24hrs', appendCount:true},
                /*canceled : {text: ' Total Orders', title: 'Total Cancelled Orders', appendCount:true},*/
                delivered : {text: ' Total Orders', title: 'Total Delivered Orders', appendCount:true},
                shipped : {text: ' Total Orders', title: 'Total Shipped Orders', appendCount:true}
            };

            $timeout(function () {
                OrderService.getStats(view_param).then(function(data){

                    if(data.status == 'success') {
                        for(var d in data.data) {
                            if(d in premiumTranslation) {
                                vm.cardItems.push({
                                    text : premiumTranslation[d].title,
                                    value : data.data[d],
                                    text_class:'text-success',
                                    indicator : 'up',
                                    action_path: '/orders/' + encodeURI(d) + card_dates,
                                    lower_text: (premiumTranslation[d].appendCount ?  data.data[d]:'') + premiumTranslation[d].text
                                });
                            }
                        }

                    }else{
                        if(typeof data.access_status != 'undefined' && typeof data.access_status != 'access_denied') {
                            UtilsService.Alert().show(data.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(data.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function(error){
                    alert(error);
                });

                TradingService.Merchant.getHighestCancellationStore({size:1, category_ids:category, from_date:view_param.from_date,to_date:view_param.to_date}).then(function (response) {

                    if(response.status == 'success') {
                        response.data.forEach(function(v) {
                            vm.cardItems.push({
                                text : 'Store with Highest Cancellation',
                                value : v.total_qty.value,
                                text_class:'text-danger',
                                indicator : 'down',
                                action_path: '/stores' + card_dates,
                                lower_text: v.total_sales + ' Total Successful Sales'
                            });
                        });
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function (error) {
                    console.log(error);
                });

                MerchantService.getPremiumStore({size:1, category_ids:category, from_date:view_param.from_date,to_date:view_param.to_date, stats:["registered","classification_premium","classification_classic","active_merchant"]}).then(function (response) {

                    if(response.status == 'success') {
                        for(var v in response.data) {
                            vm.cardItems.push({
                                text : UtilsService.makeReadable((v in premiumTranslation ? premiumTranslation[v].title : v),'_'),
                                value : response.data[v],
                                text_class:'text-info',
                                indicator : 'up',
                                action_path: '/stores' + card_dates,
                                lower_text: (v in premiumTranslation ? premiumTranslation[v].text : '')
                            });
                        }
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function (error) {
                    console.log(error);
                });

                TradingService.Product.getTopSellingProducts({size:5, order:'desc',from_date: date_timestamps.from_date, to_date:date_timestamps.to_date}).then(function(response){

                    if(response.status == 'success') {
                        vm.paneItemsMedium['TopSellingProducts'] = response.data;
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }
                }, function(error){
                    alert(error);
                });

                TradingService.Product.getTopSellingStores({size:5, order:'desc',status:'delivered', category_ids:category,from_date: date_timestamps.from_date, to_date:date_timestamps.to_date}).then(function(response){

                    if(response.status == 'success') {
                        vm.paneItemsMedium['TopSellingStores'] = response.data;
                    }else{
                        if(typeof response.access_status != 'undefined' && typeof response.access_status != 'access_denied') {
                            UtilsService.Alert().show(response.previous.message.message, {type:'danger', autoClose:true, timeout:30000});
                        }else{
                            UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:30000});
                        }
                    }

                }, function(error){
                    alert(error);
                });

            }, 10);

            vm.switchDateView = function(day_count) {

                $location.search('view', day_count);
            }
    }]);

}();