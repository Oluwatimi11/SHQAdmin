/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('warehouseBatchFilter', {
        templateUrl : '/views/warehouse/components/batch-filter.html',
        bindings : {
            type : '<',
            query : '<',
            onFilterClick : '&'
        },
        controller : ['ProductService', '$timeout','DataService','DataCache', function(ProductService, $timeout, DataService, DataCache) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = false;
            ctrl.fulfilmentTypes = [];
            ctrl.selectedStatus = 'All';
            ctrl.statuses = {
                pending:'Pending',
                scheduled:'Scheduled',
                cancelled:'Cancelled',
                declined:'Declined',
            };

            ctrl.$onInit = function() {
                if(ctrl.type == 'inbound') {
                    if('returned' in ctrl.statuses) {
                        delete ctrl.statuses.returned;
                    }
                    ctrl.statuses.accepted = 'Accepted';
                }else if(ctrl.type == 'outbound'){
                    if('accepted' in ctrl.statuses) {
                        delete ctrl.statuses.accepted;
                    }
                    ctrl.statuses.returned = 'Returned';
                }
            };

            ctrl.queryComposition = {};
            ctrl.onStatusChange = function () {
                ctrl.queryComposition.batch_status = ctrl.selectedStatus;
            }
            ctrl.applyFilter = function() {
                ctrl.onFilterClick({data: ctrl.queryComposition});
            };

            ctrl.resetFilters = function() {
                ctrl.queryComposition = {};
                ctrl.onFilterClick({data: ctrl.queryComposition});
            }
        }]
    });
}();