/**
 * Created by konga-tunde on 7/3/17.
 */
/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('paidServiceHistoryFilter', {
        templateUrl : '/views/stores/components/paid_service_filter_panel.html',
        bindings : {
            onFilterClick : '&'
        },
        controller : ['PaidService', 'PaidServiceCache', function(PaidService, PaidServiceCache) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.queryComposition = {};
            ctrl.paidServices = [];
            ctrl.paymentModes = [];

            ctrl.$onInit = function() {
                ctrl.queryComposition = {};

                PaidService.getPaymentModes().then( function (response) {
                    ctrl.paymentModes = response.data;
                });

                PaidService.getPaidServices({no_pages: 1}).then(function (response) {
                    ctrl.paidServices = response.data.list;
                });
            };

            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            };


            ctrl.resetFilters = function() {
                PaidServiceCache.removeAll();
                ctrl.queryComposition = {};
            }
        }]
    });
}();