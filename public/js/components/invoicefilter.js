/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('invoiceFilter', {
        templateUrl : '/views/invoices/components/filterpanel.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['InvoiceService', '$timeout','InvoiceCache', function(InvoiceService, $timeout,InvoiceCache) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.queryComposition = {};
            ctrl.query = '';

            ctrl.$onInit = function() {
                ctrl.queryComposition = {};
                ctrl.query = "";
            };


            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }

            ctrl.resetFilters = function() {
                InvoiceCache.removeAll();
                ctrl.queryComposition = {};
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }
        }]
    });
}();