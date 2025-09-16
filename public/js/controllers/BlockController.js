/**
 * Created by martins.olajide on 9/12/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('BlockController', ['$scope', '$rootScope', '$timeout', 'UtilsService', 'ContentService', '$window', function ($scope, $rootScope, $timeout, UtilsService, ContentService, $window) {
        var vm = this;
        vm.all_checked = 0;
        vm.blocks = [];
        var system_id = "shq";
        loadBlocks();
        vm.checkedBlocks = [];
        vm.createBlock = function () {
            vm.block_title = "";
            vm.block_desc = "";
            var params = {};
            UtilsService.Modal().show("views/modal-templates/create_block.html", {
                title: "Create Block",
                mscope: vm,
                showDefaultButtons: true,
                buttons: [{
                    name: 'create',
                    label: 'Create',
                    onClick: function () {
                        UtilsService.Modal().close();
                        params.title = vm.block_title;
                        params.description = vm.block_desc;
                        params.status = vm.is_active;
                        params.system_id = system_id;
                        ContentService.createBlock(params).then(function (response) {
                            if (!(response.error || response.code)) {
                                UtilsService.Alert().show(vm.block_title + " Block Created successfully.", {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 3000
                                });
                                $timeout(function () {
                                    $window.location.reload();
                                }, 2000);
                            }
                            else {
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 30000
                                });
                            }
                        });
                    }
                }
                ]
            });
        };

        vm.updateBlock = function (block) {
            vm.block_title = block.title;
            vm.block_desc = block.description;
            vm.is_active = block.status;
            var params = {};
            UtilsService.Modal().show("views/modal-templates/create_block.html", {
                title: "Update Block",
                mscope: vm,
                showDefaultButtons: true,
                buttons: [{
                    name: 'update',
                    label: 'Update',
                    onClick: function () {
                        UtilsService.Modal().close();
                        params.title = vm.block_title;
                        params.description = vm.block_desc;
                        params.status = vm.is_active;
                        params.block_id = block.id;
                        params.system_id = system_id;
                        ContentService.updateBlock(params).then(function (response) {
                            if (!(response.error || response.code)) {
                                UtilsService.Alert().show(vm.block_title + " Block Updated successfully.", {
                                    type: 'success',
                                    autoClose: true,
                                    timeout: 3000
                                });
                                $timeout(function () {
                                    $window.location.reload();
                                }, 2000);
                            }
                            else {
                                UtilsService.Alert().show(response.message, {
                                    type: 'danger',
                                    autoClose: true,
                                    timeout: 30000
                                });
                            }
                        });
                    }
                }
                ]
            });
        };

        function loadBlocks() {
            var params = {};
            params.system_id = system_id;
            ContentService.getBlocks(params).then(function (response) {
                if (!(response.error || response.code)) {
                    vm.blocks = response.data;
                }
                else {
                    UtilsService.Alert().show(response.message, {type: 'danger', autoClose: true, timeout: 30000});
                }
            });
        }
    }]);
}();
