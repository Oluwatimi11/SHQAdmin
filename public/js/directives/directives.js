/**
 * Created by akin.akindolani on 10/28/16.
 */

'use strict';
!function () {
    var directives = angular.module('SellerHQ.directives',[]);
    directives.directive('csvUploader', ['$timeout', function ($timeout) {
        return {
            restrict: 'A',
            scope: {
                onReady:'&'
            },
            link: function(scope, element, attrs){
                var fileInput = document.createElement("input");
                fileInput.setAttribute('type', 'file');

                $(fileInput).unbind('change').on('change', function() {
                    if (fileInput.files.length > 0 && fileInput.files[0].size > 0) {
                        readFileContent(fileInput.files[0], function (response) {
                            scope.onReady({data:response.data, errors:response.errors});
                            scope.$apply();
                        });
                    }
                });
                $("#upload_hook").append(fileInput);
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // Great success! All the File APIs are supported.
                    if (typeof Papa != 'undefined') {
                        $(document).on('dragenter', function (e) {
                            e.stopPropagation();
                            e.preventDefault();
                            //$rootScope.$broadcast('dragenter');
                            $(element).attr('style', 'background-color:#0e2540');
                        });
                        $(document).on('dragover', function (e) {
                            e.stopPropagation();
                            e.preventDefault();
                            //$rootScope.$broadcast('dragover');
                            $(element).attr('style', 'background-color:#0e2540');
                        });
                        $(document).on('dragleave', function (e) {
                            e.stopPropagation();
                            e.preventDefault();
                            //$rootScope.$broadcast('dragover');
                            $(element).attr('style', 'background-color:#fff');
                        });
                        $(document).on('drop', function (e) {
                            $(element).attr('style', 'background-color:#fff');
                            e.preventDefault();
                            var files = e.originalEvent.dataTransfer.files;
                            files = Object.keys(files).map(function(key){
                                return files[key];
                            });
                            readFileContent(files[0], function (response) {
                                scope.onReady({data:response.data, errors:response.errors});
                                scope.$apply();
                            });
                        });
                        $(element).unbind('click').on('click', function () {
                            $(fileInput).trigger('click');
                        });
                    }
                }

                function getKey (obj)
                {
                    var key = null;
                    if(typeof obj[0] == 'object')
                    {
                        key = Object.keys(obj[0]);
                    }
                    return key;
                }

                function readFileContent(file, callback) {
                    if (typeof Papa == 'undefined') {
                        return [];
                    }
                    var _data = [];
                    var _errors = [];
                    //Papa.LocalChunkSize = 2048;
                    Papa.parse(file, {
                        quotes: false,
                        fastMode:false,
                        skipEmptyLines:true,
                        dynamicTyping: false,
                        header: true,
                        complete: function(results) {
                            $(fileInput).val("");
                            if(typeof callback == 'function') {
                                callback({data:results, errors: _errors});
                            }
                        }
                    });
                }
            }
        }

    }]);

    directives.directive('shqCalendar', ['$parse', function ($parse) {
        return  {
            restrict:'A',
            link : function (scope, element, attrs) {
                var defaultDate = typeof attrs.defaultDate == 'undefined' ? '' : attrs.defaultDate;
                var maxDate = typeof attrs.maxDate == 'undefined' ? '' : attrs.maxDate;
                $(element).datepicker({
                    format: 'yyyy-mm-dd',
                    autoClose:true,
                    defaultViewDate:defaultDate,
                    endDate:maxDate
                });
            }
        }
    }]);

    directives.directive('sortableList', [function () {
        return  {
            restrict:'A',
            scope:{
                onListSorted:'&'
            },
            link : function (scope, element, attrs) {
                var list = document.getElementById(attrs.id);
                Sortable.create(list, {
                    onUpdate:function (event) {
                        scope.$apply(function () {
                           scope.onListSorted({data:event});
                        });
                    }
                });
            }
        }
    }]);

    directives.directive('dateTime', [function () {
        return {
            restrict: "A",
            require: "ngModel",
            link: function (scope, element, attrs, ngModelCtrl) {
                var dtp = $(element).parent().datetimepicker({
                    useCurrent:true,
                    sideBySide: true,
                    minDate: new Date()
                });
                dtp.on("dp.change", function (e) {
                    ngModelCtrl.$setViewValue(e.date);
                    scope.$apply();
                });
            }
        };
    }]);

    directives.directive('stringToNumber',function () {
        return {
            require: 'ngModel',
            link: function(scope, element, attrs, ngModel) {
                ngModel.$parsers.push(function(value) {
                    return '' + value;
                });
                ngModel.$formatters.push(function(value) {
                    return parseFloat(value);
                });
            }
        };
    });

    directives.directive('allowPattern', function() {
        return {
            restrict: "A",
            compile: function (tElement, tAttrs) {
                return function (scope, element, attrs) {
                    // I handle key events
                    element.bind("keypress", function (event) {
                        var keyCode = event.which || event.keyCode; // I safely get the keyCode pressed from the event.
                        var keyCodeChar = String.fromCharCode(keyCode); // I determine the char from the keyCode.

                        // If the keyCode char does not match the allowed Regex Pattern, then don't allow the input into the field.
                        if (!keyCodeChar.match(new RegExp(attrs.allowPattern, "i"))) {
                            event.preventDefault();
                            return false;
                        }

                        //added by ikenna.okonkwo@konga.com for our use case
                        if(attrs.doNotRepeat) {
                            var inputSoFar = element.val(),
                                previousChar = inputSoFar.charAt(inputSoFar.length-1),
                                doNotRepeat = new RegExp(attrs.doNotRepeat, "gi");
                            if (keyCodeChar.match(doNotRepeat) && previousChar.match(doNotRepeat)) {
                                event.preventDefault();
                                return false;
                            }
                        }

                        if(attrs.upperLimit) {
                            var value = parseInt(element.val());
                            var new_val = parseInt(value + "" + keyCodeChar);
                            var max = parseInt(attrs.upperLimit);
                            if(new_val > max) {
                                element.val(value);
                                if(attrs.onError) {
                                    scope.$apply(attrs.onError);
                                }
                                event.preventDefault();
                                return false;
                            }
                        }
                    });

                    // element.bind('keyup')
                };
            }
        }
    });
}();
