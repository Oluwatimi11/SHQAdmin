'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('InventoryController', ['$scope','$timeout', 'InventoryService', 'UserService', 'UtilsService', 'Definitions', '$routeParams','$window', function($scope, $timeout, InventoryService, UserService, UtilsService, Definitions, $routeParams, $window){
        var vm = this;

        vm.groups = [];
        vm.selected_group = {};
        vm.selected_group_id = null;
        vm.selected_officer_group_id = null;
        vm.selected_group_products = [];
        vm.selected_group_officers = [];
        vm.check_products_length = 0;
        vm.check_officers_length = 0;
        vm.checkedProducts = {};
        vm.all_products_checked = false;
        vm.all_officers_checked = false;
        vm.error = '';
        vm.bulkUploadColumn = ['product_id'];
        vm.uploadedSkus = [];
        vm.uploadedCsvData = {
            message: "",
            serverError: false,
            errors: [],
            success: []
        };

        vm.stock_pagination = {};
        vm.group_pagination = {};

        vm.stock_param_filter = {
            count: 20,
            page: 0
        };

        vm.group_param_filter = {
            count: 20,
            page: 0
        };

        vm.officers = [];
        vm.checkedOfficers = {};
        vm.checkedNewOfficers = {};
        vm.groupOfficers = [];

        $timeout(function () {
            getGroups(function () {
                getGroupOfficers(function () {
                    getGroupProducts();
                });
            });
        },10);

        $scope.$watch(function () {
            return vm.checkedProducts;
        }, function (new_val) {
            vm.check_products_length = 0;
            for(var d in new_val) {
                if(new_val[d] === 1) {
                    vm.check_products_length += 1;
                }
            }
        }, true);

        $scope.$watch(function () {
            return vm.all_products_checked;
        }, function (newValue) {
            checkAllProducts(newValue);
        }, true);

        function checkAllProducts(value) {
            for(var d in vm.selected_group_products) {
                vm.checkedProducts[vm.selected_group_products[d].product_id] =  value;
            }
        }


        $scope.$watch(function () {
            return vm.checkedOfficers;
        }, function (new_val) {
            vm.check_officers_length = 0;
            for(var d in new_val) {
                if(new_val[d] === 1) {
                    vm.check_officers_length += 1;
                }
            }
        }, true);

        $scope.$watch(function () {
            return vm.all_officers_checked;
        }, function (newValue) {
            checkAllOfficers(newValue);
        }, true);

        function checkAllOfficers(value) {
            for(var d in vm.groupOfficers) {
                vm.checkedOfficers[vm.groupOfficers[d].officer_id] =  value;
            }
        }

        vm.getGroups = getGroups;
        vm.getGroupProducts = getGroupProducts;
        vm.groupSelectionChange = getGroupProducts;
        vm.addProducts = addProducts;
        vm.deleteProduct = deleteProduct;
        vm.deleteMultipleProducts = deleteMultipleProducts;
        vm.addThresholdGroup = addThresholdGroup;
        vm.editThresholdGroup = editThresholdGroup;
        vm.deleteThresholdGroup = deleteThresholdGroup;
        vm.addOfficers = addOfficers;
        vm.officerGroupSelectionChange = getGroupOfficers;
        vm.deleteOfficer = deleteOfficer;
        vm.deleteMultipleOfficers = deleteMultipleOfficers;


        vm.nextGroupPage = function(page) {
            goToNextGroups(page);
        };
        vm.nextStockPage = function(page) {
            goToNextStock(page);
        };


        function goToNextGroups(page) {
            vm.group_param_filter.page = page;
            getGroups()
        }

        function goToNextStock(page) {
            vm.stock_param_filter.page = page;
            getGroupProducts();
        }

        vm.changeGroupPageSize = function (value) {
            vm.group_param_filter.count = value;
            getGroups()
        };

        vm.changeStockPageSize = function (value) {
            vm.stock_param_filter.count = value;
            getGroupProducts();
        };

        var bulkUploadStandards = {
            BULK_ADD_PRODUCT : {
                tag: 'product_add',
                name: 'BULK Product Add to Group',
                columnMap: ['product_id'],
                parser: function (item) {
                    vm.uploadedSkus.push(item.sku);
                    return item;
                }
            }
        };

        vm.onCSVReady = function (data, error) {
            vm.uploadedSkus = [];
            var col_count = UtilsService.CsvProcessor().detectColCount(data);
            var data_headers = UtilsService.CsvProcessor().detectColHeaders(data);
            var possible_cols = null;
            for(var d in bulkUploadStandards) {
                if(vm.bulkUploadColumn.length === col_count) {
                    var map = bulkUploadStandards[d].columnMap.slice();
                    var t = UtilsService.CsvProcessor().isArrayDiff(data_headers, map);
                    if(!t) {
                        possible_cols = bulkUploadStandards[d];
                    }else{
                        possible_cols = null;
                    }
                }
                if(possible_cols !== null) {
                    vm.csvParsed = true;
                    vm.uploadedCsvData.message = "";
                    var dataArray = data.data;
                    var invalidData = [];
                    for(var i = 0; i < dataArray.length; i++) {
                        var item = bulkUploadStandards[d].parser(dataArray[i]);
                        if(typeof item.status !== "undefined") {
                            invalidData.push(item);
                        }
                    }
                    vm.csvParsed = true;
                    if (invalidData.length !== 0) {
                        vm.uploadedCsvData.errors = invalidData;
                        vm.uploadedCsvData.message = "The file uploaded had error(s) kindly fix and re-upload";
                    }else {
                        vm.uploadedCsvData.success = dataArray;
                    }
                }else{
                    vm.csvParsed = true;
                    vm.uploadedCsvData.message = "Error in File: The CSV must contain only " + vm.bulkUploadColumn.length + " columns. (" + vm.bulkUploadColumn.join(" | ") + " )";
                }
            }

        };

        function getGroups(cb) {
            InventoryService.getGroups(vm.group_param_filter).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    vm.groups = response.data.list;
                    if(vm.selected_group_id === null && vm.groups.length > 0) {
                        vm.selected_group_id = vm.groups[0].id;
                        vm.selected_officer_group_id = vm.groups[0].id;
                    }
                    vm.group_pagination.paging = response.data.paging;
                    vm.group_pagination.count = response.data.count;
                    vm.group_pagination.total_count = response.data.total_count;

                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:3000});
                }
                if(typeof cb === 'function') {
                    cb.apply(vm);
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type:'danger',
                    autoClose:true,
                    timeout:3000}
                );
            });
        }

        function getGroupOfficers(cb) {
            vm.checkedOfficers = {};
            UtilsService.loader().show();
            var payload = {
                group_id: vm.selected_officer_group_id,
                action: Definitions.InventoryActions.VIEW,
                embed: "officer",
                fields: "*, officer.first_name, officer.last_name, officer.email"
            };
            InventoryService.getGroupOfficers(payload).then(function (response) {
                UtilsService.loader().hide();
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    vm.groupOfficers = response.data.list;
                    vm.groupOfficersIds =  [];
                    vm.groupOfficers.forEach(function (t) {
                        vm.groupOfficersIds.push(t.officer_id);
                    })
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
                if(typeof cb === 'function') {
                    cb.apply(vm);
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }

        function getGroupProducts() {
            vm.checkedProducts = {};
            UtilsService.loader().show();

            vm.stock_param_filter.group_id = vm.selected_group_id;
            vm.stock_param_filter.action = Definitions.InventoryActions.VIEW;
            vm.stock_param_filter.embed = "product";
            vm.stock_param_filter.fields = "*, product.name, product.sku";
            InventoryService.getGroupProducts(vm.stock_param_filter).then(function (response) {
                UtilsService.loader().hide();
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    vm.selected_group_products = response.data.list;

                    vm.stock_pagination.paging = response.data.paging;
                    vm.stock_pagination.count = response.data.count;
                    vm.stock_pagination.total_count = response.data.total_count;
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
            }, function () {
                UtilsService.loader().hide();
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }

        function addProducts() {
            UtilsService.Modal().show("views/modal-templates/bulk_add_product_to_threshold_group.html", {
                title:"Add Products" ,
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'proceed',
                    label:'Proceed',
                    onClick:function() {
                        publishUpdate(vm.uploadedCsvData.success);
                    }
                }]
            });
        }

        function publishUpdate(data) {
            UtilsService.Modal().close();
            if(data.length > 0) {
                UtilsService.loader().show();

                var payload;
                var product_ids = [];
                data.forEach(function (product) {
                    product_ids.push(product.product_id);
                });
                payload = {
                    product_ids: product_ids,
                    action: Definitions.InventoryActions.ADD,
                    group_id: vm.selected_group_id
                };
                InventoryService.addProductsToGroup(payload)
                    .then(function (response) {
                        if(response.status === Definitions.NetworkStatus.SUCCESS) {
                            UtilsService.Alert().show("Products added successfully... Refreshing...", {
                                type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                    $window.location.reload();
                                }
                            });
                        }else {
                            UtilsService.Alert().show(response.message, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 3000
                            });
                        }
                        UtilsService.Modal().close();
                        UtilsService.loader().hide();
                    }, function (error) {
                        UtilsService.Alert().show(Definitions.NetworkError, {
                            type: 'danger',
                            autoClose: true,
                            timeout: 3000
                        });
                    });

            }else {
                UtilsService.Alert().show("Please select a file. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
            }
        }

        function deleteProduct(product) {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Delete Product - " + product.product.name ,
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        proceedWithProductDeletion(product);
                    }
                }]
            });
        }

        function proceedWithProductDeletion(product) {
            UtilsService.Modal().close();
            UtilsService.loader().show();
            var params = {
                action: Definitions.InventoryActions.REMOVE,
                product_ids: [product.product_id],
                group_id: product.threshold_group_id
            };
            InventoryService.deleteProduct(params).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    UtilsService.Alert().show("Product deleted successfully... Refreshing...", {
                        type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                            $window.location.reload();
                        }
                    });
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
                UtilsService.loader().hide();
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }

        function deleteMultipleProducts() {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Delete Multiple Products",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        proceedWithMultipleProductsDeletion();
                    }
                }]
            });
        }

        function proceedWithMultipleProductsDeletion() {
            UtilsService.Modal().close();
            UtilsService.loader().show();
            var products_ids = [];
            for(var product_id in vm.checkedProducts) {
                if(vm.checkedProducts[product_id] === 1) {
                    products_ids.push(product_id);
                }
            }
            var params = {
                action: Definitions.InventoryActions.REMOVE,
                product_ids: products_ids,
                group_id: vm.selected_group_id
            };
            InventoryService.deleteProduct(params).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    UtilsService.Alert().show("Products deleted successfully... Refreshing...", {
                        type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                            $window.location.reload();
                        }
                    });
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
                UtilsService.loader().hide();
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }
        
        function addThresholdGroup() {
            UtilsService.Modal().show('views/modal-templates/add_threshold_group.html', {
                title: 'Add Threshold group',
                showDefaultButtons: true,
                mscope: vm,
                buttons: [{
                    label: "Add",
                    name: 'proceed',
                    onClick: function (param) {
                        if(validateInput(vm.new_group)){
                            UtilsService.loader().show();
                            var payload = {
                                action: Definitions.InventoryActions.CREATE,
                                name: vm.new_group.name,
                                threshold: vm.new_group.threshold,
                                status:(vm.new_group.status !== undefined) ? vm.new_group.status : "0"
                            };
                            InventoryService.addGroup(payload).then(function (response) {
                                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                                    UtilsService.Alert().show("Threshold group added successfully... Refreshing...", {
                                        type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                            $window.location.reload();
                                        }
                                    });
                                }else {
                                    UtilsService.Alert().show(response.message, {
                                        type: 'danger',
                                        autoClose: true,
                                        timeout: 3000
                                    });
                                }
                                UtilsService.Modal().close();
                                UtilsService.loader().hide();
                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 3000
                                });
                            });
                        } else{
                            vm.error = Definitions.FORMERROR.INCOMPLETE_FIELDS;
                        }
                    }
                }]
            });
        }

        function editThresholdGroup(group) {
            vm.new_group = group;
            UtilsService.Modal().show('views/modal-templates/add_threshold_group.html', {
                title: 'Update Threshold group',
                showDefaultButtons: true,
                mscope: vm,
                buttons: [{
                    label: "Update",
                    name: 'proceed',
                    onClick: function (param) {
                        if (validateInput(vm.new_group)) {
                            UtilsService.loader().show();
                            var payload = {
                                action: Definitions.InventoryActions.UPDATE,
                                group_id: vm.new_group.id,
                                name: vm.new_group.name,
                                threshold: vm.new_group.threshold,
                                status: (vm.new_group.status !== undefined) ? vm.new_group.status : "0"
                            };
                            InventoryService.updateGroup(payload).then(function (response) {
                                if (response.status === Definitions.NetworkStatus.SUCCESS) {
                                    UtilsService.Alert().show("Threshold group updated successfully... Refreshing...", {
                                        type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                            $window.location.reload();
                                        }
                                    });
                                } else {
                                    UtilsService.Alert().show(response.message, {
                                        type: 'danger',
                                        autoClose: true,
                                        timeout: 3000
                                    });
                                }
                                UtilsService.Modal().close();
                                UtilsService.loader().hide();
                            }, function () {
                                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 3000
                                });
                            });
                        } else {
                            vm.error = Definitions.FORMERROR.INCOMPLETE_FIELDS;
                        }
                    }
                }]
            });
        }

        function deleteThresholdGroup(group) {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Delete Threshold Group - " + group.name ,
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {
                        proceedWithGroupDeletion(group);
                    }
                }]
            });
        }

        function proceedWithGroupDeletion(group) {
            UtilsService.Modal().close();
            UtilsService.loader().show();
            var params = {
                action: Definitions.InventoryActions.DELETE,
                group_id: group.id
            };
            InventoryService.deleteGroup(params).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    UtilsService.Alert().show("Threshold group deleted successfully... Refreshing...", {
                        type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                            $window.location.reload();
                        }
                    });
                }else {
                    UtilsService.Alert().show(response.message, {
                        type: 'danger',
                        autoClose: true,
                        timeout: 3000
                    });
                }
                UtilsService.loader().hide();
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                    type: 'danger',
                    autoClose: true,
                    timeout: 3000
                });
            });
        }

        function addOfficers() {
            fetchOfficers(function () {
                UtilsService.Modal().show("views/modal-templates/add_officer_to_threshold_group.html", {
                    title:"Add Officers to Threshold Group",
                    mscope:vm,
                    showDefaultButtons:true,
                    buttons:[{
                        name:'Add',
                        label:'Proceed',
                        onClick:function() {
                            UtilsService.Modal().close();
                            UtilsService.loader().show();

                            var officer_ids = [];
                            for(var id in vm.checkedNewOfficers) {
                                if(vm.checkedNewOfficers[id] === 1) {
                                    officer_ids.push(id);
                                }
                            }

                            if(officer_ids.length !== 0) {
                                var payload;
                                payload = {
                                    officer_ids: officer_ids,
                                    action: Definitions.InventoryActions.ADD,
                                    group_id: vm.selected_officer_group_id
                                };
                                InventoryService.addOfficersToGroup(payload)
                                    .then(function (response) {
                                        if(response.status === Definitions.NetworkStatus.SUCCESS) {
                                            UtilsService.Alert().show("Officers added successfully... Refreshing...", {
                                                type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                                    $window.location.reload();
                                                }
                                            });
                                        }else {
                                            UtilsService.Alert().show(response.message, {
                                                type: 'danger',
                                                autoClose: true,
                                                timeout: 3000
                                            });
                                        }
                                        UtilsService.Modal().close();
                                        UtilsService.loader().hide();
                                    }, function (error) {
                                        UtilsService.Alert().show(Definitions.NetworkError, {
                                            type: 'danger',
                                            autoClose: true,
                                            timeout: 3000
                                        });
                                    });

                            }else {
                                UtilsService.loader().hide();
                                UtilsService.Alert().show("Please select an officer. Empty record detected.", {type:'danger', autoClose:true, timeout:3000});
                            }
                        }
                    }]
                });
            });
        }

        function deleteOfficer(officer) {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Delete Officer - " + officer.officer.first_name + " " + officer.officer.last_name,
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {

                        UtilsService.Modal().close();
                        UtilsService.loader().show();
                        var params = {
                            action: Definitions.InventoryActions.REMOVE,
                            officer_ids: [officer.officer_id],
                            group_id: officer.threshold_group_id
                        };
                        InventoryService.deleteOfficer(params).then(function (response) {
                            if(response.status === Definitions.NetworkStatus.SUCCESS) {
                                UtilsService.Alert().show("Officer deleted successfully... Refreshing...", {
                                    type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                        $window.location.reload();
                                    }
                                });
                            }else {
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 3000
                                });
                            }
                            UtilsService.loader().hide();
                        }, function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 3000
                            });
                        });

                    }
                }]
            });
        }

        function deleteMultipleOfficers() {
            UtilsService.Modal().show("views/modal-templates/confirm_prompt_modal.html", {
                title:"Delete Multiple Officers",
                mscope:vm,
                showDefaultButtons:true,
                buttons:[{
                    name:'Proceed',
                    label:'Proceed',
                    onClick:function() {

                        UtilsService.Modal().close();
                        UtilsService.loader().show();
                        var officer_ids = [];
                        for(var officer_id in vm.checkedOfficers) {
                            if(vm.checkedOfficers[officer_id] === 1) {
                                officer_ids.push(officer_id);
                            }
                        }
                        var params = {
                            action: Definitions.InventoryActions.REMOVE,
                            officer_ids: officer_ids,
                            group_id: vm.selected_officer_group_id
                        };
                        InventoryService.deleteOfficer(params).then(function (response) {
                            if(response.status === Definitions.NetworkStatus.SUCCESS) {
                                UtilsService.Alert().show("Officers deleted successfully... Refreshing...", {
                                    type: 'success', autoClose: true, timeout: 3000, onClose: function () {
                                        $window.location.reload();
                                    }
                                });
                            }else {
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 3000
                                });
                            }
                            UtilsService.loader().hide();
                        }, function () {
                            UtilsService.Alert().show(Definitions.Errors.NetworkError, {
                                type: 'danger',
                                autoClose: true,
                                timeout: 3000
                            });
                        });
                    }
                }]
            });
        }


        function fetchOfficers(cb) {
            UserService.getOfficers({no_pages:true}).then(function (response) {
                if(response.status === Definitions.NetworkStatus.SUCCESS) {
                    if(response.data.list && response.data.list.length > 0) {
                        vm.officers = response.data.list;
                        vm.officers = vm.officers.filter(function (officer) {
                            return !vm.groupOfficersIds.includes(officer.id);
                        })
                    }

                    if(typeof cb !== 'undefined') {
                        cb();
                    }
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:5000});
            });
        }

        function validateInput(object) {
            return typeof object !== 'undefined';
        }
    }]);
}();