/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('storeFilter', {
        templateUrl : '/views/stores/components/filterpanel.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['PaidService', 'PaidServiceCache','Definitions', function(PaidService, PaidServiceCache, Definitions) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.queryComposition = {};
            ctrl.query = '';
            ctrl.paidServiceGroups = [];
            ctrl.productTypes = {};

            ctrl.$onInit = function() {
                ctrl.queryComposition = {};
                ctrl.query = "";
                ctrl.productTypes = Definitions.Products.Types;
                PaidService.getGroups().then ( function (response) {
                   ctrl.paidServiceGroups = response.data.list;
               });
            };


            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }

            ctrl.resetFilters = function() {
                PaidServiceCache.removeAll();
                ctrl.queryComposition = {};
            }
        }]
    });
}();