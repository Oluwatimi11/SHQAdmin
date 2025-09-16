/**
 * Created by itunu.babalola on 4/5/17.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('CategorySettingController', ['$scope','UtilsService','Definitions','CategoryService', '$timeout','$window', function ($scope, UtilsService, Definitions, CategoryService, $timeout, $window) {

        var vm = this;
        vm.excluded_categories =[];
        vm.webStores= Definitions.WebStores.web_stores;
        vm.add_category ={};
        vm.pagination = {};
        vm.active_web_store = null;
        vm.error ='';
        vm.fetch_param={
           count:20,
            page:0
        };
        vm.getExcludedCategories = getExcludedCategories;
        vm.addExcludedCategory = addExcludedCategory;
        vm.getCategoryDetails = getCategoryDetails;
        vm.remove =remove;

        vm.nextPage = function(page) {
            goToNext(page);
        };

        vm.changePageSize = function(count){
            vm.fetch_param.count=count
        };

        $timeout(function () {
            getExcludedCategories(vm.webStores[0].id);
        },1);

        function goToNext(page) {
            vm.fetch_param.page = page;
            getExcludedCategories( vm.active_web_store)
        }

        $scope.$watch(function () {
            return vm.add_category.id;
        }, function (newValue) {
            vm.add_category.name = null;
        }, true);


        function getCategoryDetails(category_id) {
            UtilsService.loader().show();
            CategoryService.getCategoryDetails({web_store_id:vm.active_web_store,categoryids:category_id}).then(function (response) {
                UtilsService.loader().hide();
                if(response.status == 'success'){
                    if(response.data[category_id]) {
                        vm.error ='';
                        vm.add_category.name = response.data[category_id].name;
                    }
                    else{
                        vm.error ='No category exist with this Id, PLease check again'
                    }
                }

            })
        }

        function getExcludedCategories(id) {
            UtilsService.loader().show();
            vm.active_web_store = id;
            CategoryService.viewExcluded({web_store_id:id,page:vm.fetch_param.page,count:vm.fetch_param.count}).then(function (response) {
                UtilsService.loader().hide();
                if(response.status == 'success'){
                    vm.excluded_categories = response.data.list;
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;
                }else{

                }
            },function (error) {

            })
        }

        function addExcludedCategory() {
            UtilsService.Modal().show('views/modal-templates/create_excluded.html' ,{
                title:'Create Excluded Category',
                showDefaultButtons:false,
                mscope: vm,
                buttons:[
                    {
                        label :'Close',
                        name :'close',
                        class:'btn-default',
                        onClick:function (param) {
                            UtilsService.Modal().close();
                        }
                    },
                    {
                        label :'Continue',
                        name :'proceed',
                        onClick: function (param) {
                            if(vm.add_category.name) {
                            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',{
                                title:'Confirmation',
                                showDefaultButtons:true,
                                mscope: vm,
                                buttons:[{
                                    label :'Yes',
                                    name :'yes',
                                    onClick: function (param) {
                                            vm.error = '';
                                            UtilsService.Modal().close();
                                            UtilsService.loader().show();
                                            CategoryService.createExcluded({
                                                web_store_id: vm.active_web_store,
                                                category_id: parseInt(vm.add_category.id)
                                            }).then(function (response) {
                                                UtilsService.loader().hide();
                                                if (response.status == 'success') {
                                                    UtilsService.Alert().show('Excluded Category Added Successfully', {
                                                        type: 'success',
                                                        autoClose: true,
                                                        timeout: 5000
                                                    });
                                                    $timeout(
                                                        function () {
                                                            $window.location.reload(true);
                                                        }, 1000
                                                    );

                                                } else {
                                                    if (response.message.message.indexOf('Integrity constraint violation') != -1) {
                                                        UtilsService.Alert().show('The selected category has been excluded before', {
                                                            type: 'danger',
                                                            autoClose: true,
                                                            timeout: 5000
                                                        });
                                                        $timeout(
                                                            function () {
                                                                $window.location.reload(true);
                                                            }, 1000
                                                        );
                                                    } else {
                                                        UtilsService.Alert().show(response.message, {
                                                            type: 'danger',
                                                            autoClose: true,
                                                            timeout: 5000
                                                        })
                                                    }

                                                }
                                            }, function (error) {
                                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                                    type: 'danger',
                                                    autoClose: true,
                                                    timeout: 2000
                                                });
                                            })
                                        }

                                }]
                            });
                        }else{
                                vm.error = 'Please confirm category name first';
                            }

                        }
                    }

                ]

            });
        }


        function remove(category_id) {
            UtilsService.Modal().show('views/modal-templates/confirm_prompt_modal.html',{
                title:'Confirmation',
                showDefaultButtons:true,
                mscope: vm,
                buttons:[{
                    label :'Yes',
                    name :'yes',
                    onClick: function (param) {
                        UtilsService.Modal().close();
                        UtilsService.loader().show();
                        CategoryService.removeExcluded({web_store_id:vm.active_web_store,categories:[parseInt(category_id)]}).then(function (response) {
                            UtilsService.loader().hide();
                            if(response.status == 'success'){
                                UtilsService.Alert().show(' Category removed from excluded list Successfully', {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 5000
                                });
                                $timeout(
                                    function () {
                                        $window.location.reload(true);
                                    },1000
                                );
                            }else{
                                UtilsService.Alert().show(response.message.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 5000
                                });
                                $timeout(
                                    function () {
                                        $window.location.reload(true);
                                    },1000
                                );
                            }

                        }, function (error) {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 5000
                            });
                        })
                    }
                }]
            });

        }




    }]);
}();