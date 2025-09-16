/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('dateTimePicker', {
        templateUrl : '/views/genericcomponent/datepicker.html',
        bindings : {
            query : '<',
            onFilterClick : '&'
        },
        controller : ['$scope', function($scope) { //Put in all dependencies.
            var ctrl = this;
            ctrl.loading = true;
            ctrl.queryComposition = {};
            ctrl.query = '';
            var el =  $('#datetimepicker5').datetimepicker({
                useCurrent:true,
                sideBySide: true,
                minDate: new Date(),
                daysOfWeekDisabled: [0,6]
            });
            el.on('dp.change' , function (e) {
                ctrl.onFilterClick({selectedDate: e.date})
            });
            
            ctrl.scheduled_at = "";
        }]
    });
}();