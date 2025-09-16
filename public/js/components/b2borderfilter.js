'use strict';

!function(){
    var app = angular.module('ShqAdmin');

    app.component('ordersFilter', {
        templateUrl: "/views/b2b/components/filterpanel.html",
        bindings: {
            query: '<',
            onFilterClick: '&'
        },
        controller: ['$timeout', function($timeout) {
            var ctrl = this;
            ctrl.loading = true;

            ctrl.onInit = function() {
                $timeout(function() {
                    ctrl.loading = false;
                }, 500);
            };

            ctrl.queryComposition = {};
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            };
            ctrl.resetFilters = function() {
                ctrl.queryComposition = {};
            };
        }]
    });
}();