/**
 * Created by martins.olajide on 9/12/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin.controllers');
    app.controller('ContentController', ['$scope', '$rootScope', '$timeout', 'ContentService', '$routeParams', 'Definitions', 'UtilsService', '$window', function ($scope, $rootScope, $timeout, ContentService, $routeParams, Definitions, UtilsService, $window) {
        var vm = this;
        vm.block_id = typeof $routeParams.block_id != 'undefined' ? $routeParams.block_id : null;
        vm.section_id = typeof $routeParams.section_id != 'undefined' ? $routeParams.section_id : null;
        vm.type = "update";
        vm.all_checked = 0;
        var newContent = {
            id: "foo",
            title: "",
            content: "",
            status: "",
            position: "",
            layout_type: "",
            content_type: "",
            created: ""
        };
        vm.contents = [];
        vm.layout_types = ["Half Page", "Full Page"];
        vm.content_types = ["Image", "Text"];
        vm.content = '';
        vm.content_title = '';
        vm.selectedContent = angular.copy(vm.contents[0]);
        loadContents();

        vm.createContent = function () {
            vm.selectedContent = newContent;
            vm.type = "create";
        };

        vm.loadContent = function (id) {
            vm.selectedContent = vm.contents[id];
            vm.type = "update";
        };

        vm.saveContent = function (type) {
            var params = {};
            params.title = vm.selectedContent.title;
            params.content = vm.selectedContent.content;
            params.content_type = vm.selectedContent.content_type;
            params.layout_type = vm.selectedContent.layout_type;
            params.block_id = vm.block_id;
            params.section_id = vm.section_id;
            params.status = vm.selectedContent.status;
            params.position = vm.selectedContent.position;
            switch (type) {
                case "create":
                    ContentService.createContent(params).then(function (response) {
                        if (!(response.error || response.code)) {
                            UtilsService.Alert().show(vm.content_title + " Content Created successfully.", {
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
                    break;
                case "update":
                    params.content_id = vm.selectedContent.id;
                    ContentService.updateContent(params).then(function (response) {
                        if (!(response.error || response.code)) {
                            UtilsService.Alert().show(vm.content_title + " Content Updated successfully.", {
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
                    break;
            }
        };

        function loadContents() {
            var params = {};
            params.block_id = vm.block_id;
            params.section_id = vm.section_id;
            ContentService.getContents(params).then(function (response) {
                if (!(response.error || response.code)) {
                    vm.contents = response.data;
                }
                else {
                    UtilsService.Alert().show(response.message, {type: 'danger', autoClose: true, timeout: 30000});
                }
            });
        }

    }]);
}();
