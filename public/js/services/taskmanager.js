/**
 * Created by charles on 7/31/17.
 */
'use strict';
!function() {
    var bulkService = angular.module('ShqAdmin');
    bulkService.service('TaskManagerService', ['$rootScope', function($rootScope) {
        var _tasks = {};
        var _running_tasks = [];
        var _max_concurrent = 10;
        var currently_running = 0;
        var task_completed = 0;
        var task_size = 0;
        var data_size = 0;
        var error_count = 0;
        var taskOptions = {};

        var Task = function(id) {
            var _self = this;
            _self.data = null;
            _self.extraData = null;
            _self.isComplete = false;
            _self.label = '';
            _self.id = typeof id == 'undefined' ? guid() : id;
            _self.executor = null;
            _self.errors = null;
            _self.run = function () {
                try{
                    if(typeof _self.executor == 'function'){
                        currently_running += 1;
                        _self.executor(_self);
                    }
                }catch (e){
                    _self.errors = e.message;
                }
            };
            _self.completed = function (has_error, errors) {
                if(has_error) {
                    _self.errors = errors;
                    error_count+=1;
                }
                _self.isComplete = true;
                task_completed++;
                $rootScope.$broadcast('on-bulk-job-progress',{task: _self, completed:task_completed, total:task_size, 
                    data_size:data_size, error_count:error_count});
                currently_running -= 1;
                runAllTasks(taskOptions);
            }
        };

        return {
            TaskFactory:TaskFactory,
            runAllTasks:runAllTasks
        };

        function TaskFactory(sendBatchFileFunction, fileData, sizeofBatchedFile, extraData) {
            var size = typeof sizeofBatchedFile == 'undefined' ? 1000 : sizeofBatchedFile;
            data_size = fileData.length;
            while (fileData.length > 0) {
                var task_item = new Task();
                task_item.data = fileData.splice(0, size) ;
                task_item.label = "Batch: " + task_item.id;
                task_item.extraData = extraData;
                task_item.executor = sendBatchFileFunction;
                _tasks[task_item.id] = task_item;
                task_size++;
            }
            return _tasks;
        }
        //_self.onProgress = null;

        function runAllTasks(options)
        {
            taskOptions = options;
            var counterIndex = 0;
            $rootScope.$broadcast('on-bulk-job-started',{tasks: _tasks, options:options,completed:task_completed,
                total:task_size, data_size:data_size, error_count:error_count});
            
            for(var tsk in _tasks) {
                if(currently_running > _max_concurrent) {
                    break;
                }
                counterIndex ++;
                if(_tasks.hasOwnProperty(tsk)){
                    if(_running_tasks.indexOf( _tasks[tsk].id) > -1){
                        continue;
                    }
                    _running_tasks.push(_tasks[tsk].id);

                    _tasks[tsk].run();
                    if('onProgress' in options && typeof options['onProgress'] == 'function') {
                        options['onProgress'].call(this, counterIndex);
                    }
                }
            }
        }
    }]);

}();