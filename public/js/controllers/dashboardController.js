
/**
 * Created by akin.akindolani on 6/8/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('DashboardController', ['$scope','OrderService', '$timeout','StatsService','UtilsService',
        function($scope, OrderService, $timeout,StatsService,UtilsService) {
        $scope.name = "Boyewa";


        var vm = this;

        vm.cardItems = [];
        vm.SalesStats = [];
            var category = UtilsService.getAuthUserCategories();

        $timeout(function(){
            OrderService.getStats().then(function(data){
                if(data.status == 'success') {
                    for(var d in data.data) {
                        vm.cardItems.push({
                            text : 'New Orders(24hrs)',
                            value : data.data[d],
                            text_class:'text-success',
                            indicator : 'up',
                            lower_text: data.data[d] + ' Total Orders'
                        });
                    }

                }else{
                }
            }, function(error){
                alert(error);
            });

            StatsService.getStats({type:'sales', report:'status', category_ids:category}).then(function(data){
                if(data.status == 'success') {
                    for(var d in data.data) {
                        vm.SalesStats.push({label:data.data[d].key, value:data.data[d].total_sales});
                    }
                }else{
                }
            }, function (error) {

            });

        }, 10);

        vm.newOrders = {
            text : 'New Orders(24hrs)',
            value : 24500,
            text_class:'text-success',
            indicator : 'up',
            lower_text: '24500 Total Orders'
        }
        //console.log(JSON.stringify(vm.newOrders));
        vm.onChartClick = function(event) {
            console.log('test');
            console.log(event);
        }
    }]);

}();