/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('GenericController', ['$scope','$rootScope','$timeout', '$sce', 'SlackReporter', function($scope, $rootScope, $timeout, $sce,SlackReporter) {
        var vm = this;
        vm.showloader = false;
        vm.showAlert = false;
        vm.show_bulk_operation = false;
        var last_report_sent = null;
        vm.Alert = {
            message:'',
            type:'alert-primary'
        };
        vm.modal = {
            template: '',
            data:{}
        };
        vm.bulkModal = {
            template: '',
            data:{},
            completed:0,
            total:0,
            percent:0.0
        };
        vm.showmodal = false;

        $rootScope.$on('loader', function(event, args) {
            vm.showloader = typeof args.show == 'undefined' ? false : args.show;
        });

        $timeout(function () {
            init();
        }, 1);




        function init() {
            var defaults = {
                loader_type:'loader-circle'
            };

            setUpLoader();

            function setUpLoader() {
                var loader_types = ['loader-circle', 'loader-default','loader-grill'];
                var lder = $('.loader');
                for(var i = 0; i < loader_types.length; i++) {
                    lder.removeClass(loader_types[i]);
                }
                lder.addClass(defaults.loader_type);
            }
        }

        $rootScope.$on('alert', function(event, args) {
            vm.showAlert = typeof args.show == 'undefined' ? false : args.show;
            if(vm.showAlert) {
                vm.Alert.message = $sce.trustAsHtml(args.message);
                if('config' in args){
                    if(args.config && 'autoClose' in args.config && args.config.autoClose) {
                        var t = typeof args.config.timeout == 'undefined' ? 5000 : args.config.timeout;
                        $timeout(function(){
                            vm.showAlert = false;
                            if(typeof args.config.onClose == 'function') {
                                args.config.onClose();
                            }
                        }, t);
                    }
                    if(args.config && 'type' in args.config) {
                        vm.Alert.type ='alert-' + (typeof args.config.type == 'undefined' ? 'primary' : args.config.type);
                    }
                } //$timeout

            }
        });

        $rootScope.$on('access_error', function(event, args) {
            vm.showloader = typeof args.show == 'undefined' ? false : args.show;
            if(vm.showloader) {
               // alert("Error Caught..... Oleeeeee!");
            }
        });

        $rootScope.$on('report', function(event, args) {
            if(last_report_sent == null) {
                last_report_sent = (new Date()).getTime();
            }
            
            var now = (new Date()).getTime();
            var diff = (now - last_report_sent) / (60000);
            if(diff == 0 || diff > 1) { //More than 1 min ago
                SlackReporter.Bug({message:(args.payload)}).then(function (resp) {
                    last_report_sent = (new Date()).getTime();
                }, function (error) {
                    last_report_sent = (new Date()).getTime();
                });
            }
        });

        $rootScope.$on('on-bulk-job-started', function (event, args) {
            vm.show_bulk_operation = true;
            vm.bulkModal.data = args;
        });
        $rootScope.$on('on-bulk-job-progress', function (event, args) {
            vm.bulkModal.data = args;
        });

        vm.closeBulkModal = function () {
            vm.show_bulk_operation = false;
            vm.bulkModal = {
                template: '',
                data:{},
                completed:0,
                total:0,
                percent:0.0
            };
        };

        vm.onCloseBtnClicked = function() {
            vm.showmodal = false;
        };
        
        vm.onCloseBtnAlert = function() {
            vm.showAlert = false;
        };

        $rootScope.$on('modal', function(event, args) {
            vm.showmodal = typeof args.template != 'undefined' && args.template != null ;
            vm.modal.template = args.template;
            vm.modal.data = args.data;
        });
    }]);

}();