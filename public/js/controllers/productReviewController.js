'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('ProductReviewController', ['$scope','$rootScope','$timeout', 'ProductReviewService', 'UserService', 'Definitions', 'UtilsService', '$routeParams', '$location', function($scope, $rootScope, $timeout, ProductReviewService, UserService, Definitions, UtilsService, $routeParams, $location) {
        var vm = this;
        vm.reviewers = [];
        vm.selected_officer = '';
        vm.pagination = {};
        vm.addReviewers = addReviewers;
        vm.removeReviewer = removeReviewer;
        vm.resetDistribution = resetDistribution;
        vm.deleteProduct = deleteProduct;
        vm.param_filter = {
            count: 20
        };
        if(typeof $routeParams.officer_id != 'undefined') {
            getReviewerProducts(vm.param_filter);
        }else {
            getReviewers();
        }

        function getReviewers() {
            ProductReviewService.getReviewers().then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS){
                    if(response.data){
                        vm.reviewers = response.data.list;
                    }
                }
            })

        }

        vm.nextPage = function(page) { goToNext(page); };
        vm.changePageSize = function (value) {
            vm.param_filter.count = value;
            getReviewerProducts(vm.param_filter);
        };

        function goToNext(page) {
            vm.param_filter.page = page;
            getReviewerProducts(vm.param_filter);
        }

        function addReviewers() {
            UserService.getOfficers({no_pages:true}).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    if(response.data.list && response.data.list.length > 0) {
                        vm.officers = response.data.list;
                        UtilsService.Modal().show('views/modal-templates/all_officers.html', {
                            title: 'Select Admin',
                            showDefaultButtons: true,
                            mscope: vm,
                            buttons: [{
                                label: 'Activate Admin',
                                name: 'proceed',
                                onClick: function () {
                                    UtilsService.Modal().close();
                                    ProductReviewService.addReviewer({officer_id: vm.selected_officer}).then(function (response) {
                                        if(response.status === Definitions.NetworkStatus.SUCCESS){
                                            UtilsService.Alert().show('Reviewer added Successfully', {type:'success', autoClose:true, timeout:5000});
                                        }
                                        else{
                                            UtilsService.Alert().show('Unable to add Reviewer', {type:'danger', autoClose:true, timeout:5000});
                                        }
                                    })
                                }
                            }]
                        });
                    }
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
            });
        }

        function removeReviewer(officer) {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Remove Officer",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        UtilsService.Modal().close();
                        ProductReviewService.removeReviewer({officer: officer}).then(function (response) {
                            if(response.status === Definitions.NetworkStatus.SUCCESS){
                                UtilsService.Alert().show('Reviewer removed Successfully', {type:'success', autoClose:true, timeout:5000});
                                $timeout(function () {location.reload(true);}, 2000
                                );
                            }
                        })
                    }
                }]
            });

        }

        function getReviewerProducts(params) {
            ProductReviewService.getReviewerProducts({filters: {'officer.id': $routeParams.officer_id}, page:params.page, count:params.count}).then(function (response) {
                vm.selected_group_products = [];
                if(response.data.list.length > 0) {
                    for(var i = 0; i < response.data.list.length; i++) {
                        vm.selected_group_products.push(response.data.list[i].product);
                    }
                    vm.pagination.paging = response.data.paging;
                    vm.pagination.count = response.data.count;
                    vm.pagination.total_count = response.data.total_count;
                }
            })
        }

        function deleteProduct(product_id) {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Remove Products From Admin",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        UtilsService.Modal().close();
                        ProductReviewService.removeReviewerProducts({product_id_list: [product_id]}).then(function (response) {
                            if(response.status === Definitions.NetworkStatus.SUCCESS){
                                UtilsService.Alert().show('Products Removed Successfully', {type:'success', autoClose:true, timeout:5000});
                                $timeout(function () {location.reload(true);}, 2000
                                );
                            }
                        })
                    }
                }]
            });
        }

        function resetDistribution() {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Reset Distribution",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        UtilsService.Modal().close();
                        ProductReviewService.resetDistribution().then(function (response) {
                            if(response.status === Definitions.NetworkStatus.SUCCESS){
                                UtilsService.Alert().show('Distribution Reset Successfully', {type:'success', autoClose:true, timeout:5000});
                                $timeout(function () {location.reload(true);}, 2000
                                );
                            }
                        })
                    }
                }]
            });

        }
    }]);

}();