/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('officerFilter', {
        templateUrl : '/views/management/components/filterpanel.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : [function() { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.queryComposition = {};
            ctrl.query = '';
            ctrl.paidServiceGroups = [];
            ctrl.productTypes = {};

            ctrl.$onInit = function() {
                ctrl.queryComposition = {};
                ctrl.query = "";
            };


            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            };

            ctrl.resetFilters = function() {
                ctrl.queryComposition = {};
            }
        }]
    });
}();