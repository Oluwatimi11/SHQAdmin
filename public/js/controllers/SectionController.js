/**
 * Created by martins.olajide on 9/12/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('SectionController', ['$scope', '$rootScope', '$timeout', '$routeParams', 'UtilsService', 'ContentService', '$window', function ($scope, $rootScope, $timeout, $routeParams, UtilsService, ContentService, $window) {
        var vm = this;
        vm.block_id = typeof $routeParams.block_id != 'undefined' ? $routeParams.block_id : null;
        vm.section_types = ["Half Page", "Full Page"];
        vm.content_types = ["Image", "Text"];
        vm.all_checked = 0;
        vm.sections = [];
        loadSections();
        function loadSections() {
            var params = {};
            params.block_id = vm.block_id;
            ContentService.getSections(params).then(function (response) {
                if (!(response.error || response.code)) {
                    vm.sections = response.data;
                }
                else {
                    UtilsService.Alert().show(response.message, {type: 'danger', autoClose: true, timeout: 30000});
                }
            });
        }

        vm.createSection = function () {
            vm.section_title = "";
            vm.section_content = "";
            vm.section_type = "";
            vm.content_type = "";
            vm.position = "";
            vm.status = "";
            var params = {};
            UtilsService.Modal().show("views/modal-templates/create_section.html", {
                title: "Create Section",
                mscope: vm,
                showDefaultButtons: true,
                buttons: [{
                    name: 'create',
                    label: 'Create',
                    onClick: function () {
                        UtilsService.Modal().close();
                        params.title = vm.section_title;
                        params.content = vm.section_content;
                        params.section_type = vm.section_type;
                        params.content_type = vm.content_type;
                        params.block_id = vm.block_id;
                        params.status = vm.is_active;
                        params.position = vm.position;
                        ContentService.createSection(params).then(function (response) {
                            if (!(response.error || response.code)) {
                                UtilsService.Alert().show(vm.section_title + " Section Created successfully.", {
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

        vm.updateSection = function (section) {
            vm.section_title = section.title;
            vm.section_content = section.content;
            vm.section_type = section.section_type;
            vm.content_type = section.content_type;
            vm.position = section.position;
            vm.is_active = section.status;
            vm.status = section.status;
            var params = {};
            UtilsService.Modal().show("views/modal-templates/create_section.html", {
                title: "Update Section",
                mscope: vm,
                showDefaultButtons: true,
                buttons: [{
                    name: 'update',
                    label: 'Update',
                    onClick: function () {
                        UtilsService.Modal().close();
                        params.title = vm.section_title;
                        params.content = vm.section_content;
                        params.section_type = vm.section_type;
                        params.content_type = vm.content_type;
                        params.block_id = section.block_id;
                        params.section_id = section.id;
                        params.position = vm.position;
                        params.status = vm.is_active;
                        ContentService.updateSection(params).then(function (response) {
                            if (!(response.error || response.code)) {
                                UtilsService.Alert().show(vm.section_title + " Section Updated successfully.", {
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

    }]);
}();
