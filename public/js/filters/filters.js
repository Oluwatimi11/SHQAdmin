/**
 * Created by akin.akindolani on 6/13/16.
 */


'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.filter('reverse', [function () {
        return function (str) {
            return str.split(' ').reverse().join(' ');
        }
    }]);
    app.filter('NairaSymbol',['$sce',function($sce) {
        return function(value){
            return $sce.trustAsHtml('&#8358; '+value);
        }
    }]);

    app.filter('pluralize',[function () {
        return function (length,singular,plural) {
            return length <= 1 ? singular : plural;
        }
    }]);

    app.filter('toDate', [function () {
        return function (date, datetype) {
            if(date) {
                var data_attr;
                data_attr = new Date(date.toString().replace(/-/g, "/"));
                if(datetype == 'difference') {
                    diff = data_attr.getDate() - new Date().getDate();
                    return diff;
                }else if(datetype == 'with-time') {
                    return moment(data_attr).format('lll');
                }else{
                    return moment(data_attr).format('ll')
                }
            }
            return date;
        }
    }]);

    app.filter('refactorText',[function () {
        return function (text,unwantedCharacter) {
            if(text){
                return text.split(''+ unwantedCharacter).join(' ');
            }
        }
    }]);

    app.filter('upperCaseFormat',[function () {
        return function (text) {
            if(text){
                return text.toUpperCase();
            }
            return text;
        }
    }]);

    app.filter('isNumber',[function () {
        return function (number, replaceWith) {
            if (!isNaN(number)) {
                return "₦" + (parseFloat(number).toFixed(2)).toString();
            }
            return replaceWith;
        }
    }]);
    
}();