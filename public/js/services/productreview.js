/**
 * Created by martins.olajide on 2/9/18.
 */

'use strict';
!function() {
    var Service = angular.module('ShqAdmin');

    Service.service('ProductReviewService', ['$resource',function ($resource) {
        var $req = $resource('/backyard/api/shqmw/v3/products/reviews/officers/:officer/:action', {}, {
            addReviewer: {method:'POST', synchronous:true},
            getReviewers: {method:'GET', synchronous:true, params:{embed:'officer'}},
            removeReviewer: {method:'PUT', synchronous:true, params:{officer:'@officer', action: 'remove'}}
        });

        var $req_details = $resource('/backyard/api/shqmw/v3/products/reviews/items/:action?filters=:filters&embed=:embed', {}, {
            getReviewerProducts: {method:'GET', synchronous:true, params:{embed:'product,main_image', filters: '@filters',page:'@page',count:'@count'}},
            removeReviewerProducts: {method:'PUT', synchronous:true, params:{action: 'remove'}}
        });

        var $req_reset = $resource('/backyard/api/shqmw/v3/products/reviews/reset', {}, {
            resetDistribution: {method:'POST', synchronous:true, params:{}}
        });

        return {
            addReviewer: addReviewer,
            removeReviewer: removeReviewer,
            getReviewers: getReviewers,
            resetDistribution: resetDistribution,
            getReviewerProducts: getReviewerProducts,
            removeReviewerProducts: removeReviewerProducts
        };

        function addReviewer(params) {
            return $req.addReviewer(params).$promise;
        }

        function removeReviewer(params) {
           return $req.removeReviewer(params).$promise;
        }

        function resetDistribution() {
            return $req_reset.resetDistribution().$promise;
        }

        function getReviewers() {
            return $req.getReviewers().$promise;
        }

        function getReviewerProducts(params) {
            params.filters = JSON.stringify(params.filters);
            return $req_details.getReviewerProducts(params).$promise;
        }

        function removeReviewerProducts(params) {
            return $req_details.removeReviewerProducts(params).$promise;
        }

    }]);
}();