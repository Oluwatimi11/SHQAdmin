/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('warehouseProductFilter', {
        templateUrl : '/views/warehouse/components/product-filter.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['ProductService', '$timeout','DataService','DataCache', function(ProductService, $timeout, DataService, DataCache) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.fulfilmentTypes = [];
            ctrl.statuses = {
                pending:'Pending',
                enabled:'Enabled',
                disabled:'Disabled',
                fix:'Rejected',
                discard:'Deleted',
            };

            ctrl.$onInit = function() {
                DataService.getFulfilmentTypes().then(function(response){
                    if(response.status == 'success') {
                        ctrl.fulfilmentTypes = response.data;
                    }
                    ctrl.loading = false;
                });
            };

            ctrl.queryComposition = {};
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }

            ctrl.resetFilters = function() {
                DataCache.removeAll();
                ctrl.queryComposition = {};
            }
        }]
    });
}();