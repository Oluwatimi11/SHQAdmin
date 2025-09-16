/**
 * Created by Omowunmi Ekun on 5/8/20.
 */

 'use strict';

 !function () {
    var app = angular.module('ShqAdmin');

    app.component('weightFilter', {
        templateUrl : '/views/weights/components/filterpanel.html',
        bindings : {
            query : '<',
            type: '<',
            onFilterClick : '&',

        },
        controller : ['WeightService', '$timeout', '$routeParams', function(WeightService, $timeout,$routeParams) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.statuses = {
                'enabled': 1,
                'disabled': 0,
            };

            ctrl.$onInit = function() {
                ctrl.batch_type = typeof $routeParams.batch_type == 'undefined' ? 'weight' : $routeParams.batch_type;
                $timeout(function() { 
                    ctrl.loading = false;
                }, 500);
            };

            ctrl.queryComposition = {};
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }

            ctrl.resetFilters = function() {
                ctrl.queryComposition = {};
            }
        }]
    });

 }();