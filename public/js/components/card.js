/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';

!function () {
    var app = angular.module('ShqAdmin');

    app.component('cardDocker', {
        templateUrl : '/views/charts/card.html',
        bindings : {
            data : '=',
            onEnterHit : '&'
        },
        controller : ['$timeout', function( $timeout) { //Put in all dependencies.
            var ctrl = this;
            
            ctrl.cardData = ctrl.data;

            ctrl.$onInit = function() {
                //console.log(ctrl.data);
            };
            
        }]
    });
}();