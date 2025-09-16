/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('orderFilter', {
        templateUrl : '/views/orders/components/filterpanel.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['OrderService', '$timeout', function(OrderService, $timeout) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;

            ctrl.$onInit = function() {
                $timeout(function() { ctrl.loading = false;}, 500);
            };

            ctrl.queryComposition = {};
            ctrl.query = 'Nice Guy';
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }

            ctrl.resetFilters = function() {
                ctrl.queryComposition = {};
            }
        }]
    });
}();