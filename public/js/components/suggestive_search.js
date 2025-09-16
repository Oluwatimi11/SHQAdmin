/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('suggestiveSearch', {
        templateUrl : '/views/genericcomponent/suggestive-search.html',
        bindings : {
            query : '=',
            onEnterHit : '&',
            applicableFilters:'='
        },
        controller : ['$timeout', function( $timeout) { //Put in all dependencies.
            var ctrl = this;

            ctrl.searchKeys = {
                order : {
                    show : 0,
                    label: 'Order Number',
                    pattern: /^[fF|rR]+[0-9]/
                },
                customer_email: {
                    show : 0,
                    label: 'Customer Email',
                    pattern: /\w@?\w/
                },
                customer_phone: {
                    show : 0,
                    label : 'Customer Phone',
                    pattern: /[\+0][0-9]/
                },
                store_name: {
                    show: 0,
                    label: 'Store Name',
                    pattern: /\w/
                },
                last_name: {
                    show: 0,
                    label: 'Last Name',
                    pattern: /\w/
                },
                first_name: {
                    show: 0,
                    label: 'First Name',
                    pattern: /\w/
                },
                store_email: {
                    show : 0,
                    label: 'Store Email',
                    pattern: /\w@?\w/
                },
                email: {
                    show : 0,
                    label: 'Email',
                    pattern: /\w@?\w/
                },
                store_phone: {
                    show: 0,
                    label: 'Store Phone',
                    pattern: /[\+0][0-9]/
                },
                merchant_id: {
                    show: 0,
                    label: 'Merchant ID',
                    pattern: /[0-9]/
                },
                product_id: {
                    show: 0,
                    label: 'Product ID',
                    pattern: /[0-9]/
                },
                product_name: {
                    show: 0,
                    label: 'Product Name',
                    pattern: /\w/
                },
                sku:{
                    show:0,
                    label: 'SKU',
                    pattern: /\w/
                },
                all: {
                    show: 1,
                    label: 'All',
                    pattern: /\*/
                }
            };
            
            ctrl.open_suggestion = false;
            ctrl.pageFilter = [];
            ctrl.$onInit = function() {
                if(typeof ctrl.applicableFilters != 'undefined') {
                    ctrl.pageFilter = ctrl.applicableFilters;
                }
            };
            
            ctrl.query = '';

            ctrl.resetSearch = function() {
                ctrl.query = '';
                ctrl.open_suggestion = false;
            };

            ctrl.composeQuery = function (query_key) {
                var _q = {};
                _q[query_key] = ctrl.query;
                ctrl.onEnterHit({data:_q}, true);
            };
            
            ctrl.onTyping = function(e) {
                if(ctrl.query.length >= 3) {
                    for(var d in ctrl.searchKeys) {

                        if(ctrl.pageFilter.length > 0 && ctrl.pageFilter.indexOf(d) < 0) {
                            continue;
                        }
                        if('undefined' != typeof ctrl.searchKeys[d].pattern && ctrl.searchKeys[d].pattern.test(ctrl.query)) {
                            ctrl.searchKeys[d].show = 1;
                        }else{
                            ctrl.searchKeys[d].show = d == 'all' ? 1 : 0;
                        }
                    }
                    $timeout(function(){
                        ctrl.open_suggestion = true;
                    });
                }else{
                    ctrl.open_suggestion = false;
                }
            }
        }]
    });
}();