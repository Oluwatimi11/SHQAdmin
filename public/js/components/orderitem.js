/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('orderItem', {
        templateUrl : '/views/orders/components/order_row.html',
        bindings : {
            order : '<',
            onFilterClick : '&'
        },
        controller : ['OrderService', '$timeout', function(OrderService, $timeout) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            
            ctrl.$onInit = function() {
                $timeout(function() { ctrl.loading = false;}, 5000);
            };

        }]
    });
}();