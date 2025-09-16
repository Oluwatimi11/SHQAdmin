/**
 * Created by martins.olajide on 7/31/2017.
 */
'use strict';
!function () {
    var app = angular.module('ShqAdmin');
    app.component('shqRadio',{
        templateUrl: '/views/genericcomponent/radiotoggle.html',
        bindings : {
            theId:  '=',
            isToggled: '=',
            toggleStatus: '@',
            onRadioToggled : '&'
        },
        controller : ['$scope', function ($scope) {
            var ctrl = this;
            ctrl.radioToggled = radioToggled;
            ctrl.is_toggled = '';
            ctrl.toggle_status = '';
            ctrl.buttonId = '';

            ctrl.$onInit = function(){
                ctrl.is_toggled = ctrl.isToggled;
                ctrl.buttonId = ctrl.theId;
                ctrl.toggle_status = ctrl.toggleStatus;
            };
            function radioToggled() {
                ctrl.onRadioToggled({toggle_status:ctrl.is_toggled, type:ctrl.toggleStatus});
            }
        }],
        controllerAs : 'ctrl'
    });
}();