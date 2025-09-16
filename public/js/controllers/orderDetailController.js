/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('orderDetailController', ['$scope', 'OrderService', '$timeout','$routeParams','UtilsService', function($scope, OrderService, $timeout,$routeParams, UtilsService) {
        var vm = this;
        vm.query = {};
        vm.Orders = [];
        vm.entity_id = $routeParams.order_id;
        $timeout(function () {
            OrderService.getOrderDetail({action:vm.entity_id, fields:"*, address.firstname,address.shipping_address_street_2,address.shipping_address_city,address.billing_address_city,address.billing_address_street_1,address.billing_address_street_2,address.shipping_address_street_1,address.billing_address_firstname, address.billing_address_lastname, address.email,address.lastname,address.email,address.billing_address_phone, merchants.merchant_id,merchants.shop_name,merchants.email,products.name, products.sku,products.price,products.qty,products.status,child_orders.entity_id,child_orders.commercial_id,child_orders.order_state,child_orders.total_paid,child_orders.created_date,child_orders.payout_status, parent_order.entity_id,parent_order.commercial_id", embed: "address, merchants,products,child_orders, parent_order"}).then(function(response){
                if(response.status == 'success'){
                    vm.Orders = response.data;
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
        },10);

    }]);

}();
