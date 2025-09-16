/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('taskManagerModal', {
        templateUrl : '/views/modal-templates/batch_executor.html',
        bindings : {
            data : '<',
            onCloseBtnClicked : '&'
        },
        controller : ['$scope', '$templateRequest', '$sce', '$compile','$route','UtilsService', function( $scope, $templateRequest, $sce, $compile, $route, UtilsService) { //Put in all dependencies.
            var ctrl = this;
            ctrl.bulkModal = {
                options:{title:''},
                tasks:{},
                task:{},
                completed:0,
                total:0,
                data_size:0,
                error_count:0,
                percent:0
            };

            ctrl.$onInit = function() {
                
            };

            ctrl.$onChanges = function(currentValue ) {
                
               try{
                    ctrl.bulkModal.options = currentValue.data.currentValue.options;
                   if(typeof currentValue.data.currentValue.task != 'undefined') {
                       ctrl.bulkModal.tasks[currentValue.data.currentValue.task.id] = currentValue.data.currentValue.task;
                   }else {
                       ctrl.bulkModal.tasks = currentValue.data.currentValue.tasks;
                   }

                    ctrl.bulkModal.completed = currentValue.data.currentValue.completed;
                    ctrl.bulkModal.total = currentValue.data.currentValue.total;
                    ctrl.bulkModal.data_size = currentValue.data.currentValue.data_size;
                    ctrl.bulkModal.error_count = currentValue.data.currentValue.error_count;
                    ctrl.error_rate = (ctrl.bulkModal.error_count / ctrl.bulkModal.total) * 100;
                   ctrl.bulkModal.percent = (ctrl.bulkModal.completed / ctrl.bulkModal.total) * 100;;
                }catch(e) {
                   
                }

            };

            ctrl.closeModal = function () {
                ctrl.bulkModal = {
                    options:{title:''},
                    tasks:{},
                    task:{},
                    completed:0,
                    total:0,
                    data_size:0,
                    error_count:0,
                    percent:0
                };
                $route.reload();
                ctrl.onCloseBtnClicked();
            };

            ctrl.downLoadButtonClicked = function () {
               //Todo download errors from ctrl.bulkModal.tasks
            };
        }]
    });
}();