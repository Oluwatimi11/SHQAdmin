/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('productFilter', {
        templateUrl : '/views/products/components/filterpanel.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['ProductService', '$timeout','DataService','DataCache','Definitions', function(ProductService, $timeout, DataService, DataCache, Definitions) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.fulfilmentTypes = [];
            ctrl.productTypes = Definitions.Products.Types;
            ctrl.warrantyPeriods = [];
            ctrl.statuses = {
                pending:'Pending',
                enabled:'Enabled',
                disabled:'Disabled',
                fix:'Rejected',
                discard:'Deleted'
            };

            ctrl.$onInit = function() {
                $timeout(function () {
                    getAttributeOptions('warranty_period');
                    getFulfilmentTypes();
                }, 10)
            };

            ctrl.queryComposition = {};
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            };

            ctrl.resetFilters = function() {
                DataCache.removeAll();
                ctrl.queryComposition = {};
            };

            /**
             * Get Available Attribute Options
             * @param value
             */
            function getAttributeOptions(value) {
                ProductService.getAttributeOption({attributes:value}).then(function (response) {
                    if(response.status == 'success'){
                        ctrl.warrantyPeriods = response.data[value];
                    }
                    ctrl.loading = false;
                });
            }

            /**
             * Get All Fulfilment Types
             */
            function getFulfilmentTypes() {
                DataService.getFulfilmentTypes().then(function(response){
                    if(response.status == 'success') {
                        ctrl.fulfilmentTypes = response.data;
                    }
                    ctrl.loading = false;
                });
            }
        }]
    });
}();