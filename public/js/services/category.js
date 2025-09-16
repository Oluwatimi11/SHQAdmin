/**
 * Created by itunu.babalola on 4/5/17.
 */
'use strict';
!function() {
    var category = angular.module('ShqAdmin');

    category.service('CategoryService', ['$resource' , 'ExcludedCategoryCache', function($resource, ExcludedCategoryCache) {
        var $req = $resource('/backyard/api/shqmw/v3/webstore/:web_store_id/category/excluded?page=:page&count=:count&:order_by=t.created_at desc',{}, {
            viewExcluded:{
                method:'GET',
                isArray:false,
                params:{
                    page:'@page',
                    web_store_id:'@web_store_id',
                    count:'@count'
                }
            },

            createExcluded:{
                method:'POST',
                isArray:false,
                params:{
                    web_store_id:'@web_store_id'
                }
            },

            removeExcluded:{
                method:'PUT',
                isArray:false,
                params:{
                    web_store_id:'@web_store_id'
                }
            }
        });

        var $req2 = $resource('/backyard/api/shqmw/v3/category?web_store_id=:web_store_id&categoryids=:categoryids',{},{
            getCategoryDetails:{
                method:'GET',
                isArray:false,
                params:{
                    page:'@page',
                    web_store_id:'@web_store_id',
                    categoryids:'@categoryids'
                }
            }
        });
        return {
            viewExcluded:viewExcluded,
            createExcluded:createExcluded,
            removeExcluded:removeExcluded,
            getCategoryDetails:getCategoryDetails
        };


        function viewExcluded(params) {
            return  $req.viewExcluded(params).$promise;
        }

        function createExcluded(params) {
            console.log(params);
            return $req.createExcluded(params).$promise;
        }

        function removeExcluded(params) {
            return $req.removeExcluded(params).$promise;
        }

        function getCategoryDetails(params) {
            return $req2.getCategoryDetails(params).$promise;
        }


    }]);


    category.factory('ExcludedCategoryCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('excludedCategoryCache')
    }]);

}();