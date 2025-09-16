/**
 * Created by akin.akindolani on 6/27/16.
 */
'use strict';
!function() {
    var utilService = angular.module('ShqAdmin');

    utilService.service('UtilsService', ['$resource','$rootScope','Definitions', 'ngProgressFactory' , function($resource, $rootScope, Definitions, ngProgressFactory) {
        var $req = $resource('/backyard/api/shqmw/v3/orders/:action?page=:page&count=20&fields=:fields&embed=:embed&:order_by',{}, {
            getStats : {isArray:false, method:'GET',params:{action:'stats'}}
        });
        var $req_access = $resource('/backyard/api/shqmw/v3/admin/access/:token/accepted/', null, {
            'update': { method:'PUT', synchronous:true, params:{token:'@accessToken'}}
        });

        // variables for batch upload process
        var progressBar = ngProgressFactory.createInstance();
        var batchedFilesSentCounter = 0;
        var noOfFilesToBeSent = 0;
        var progressBarOffset =  3;
        var batchStartIndex = 0;
        var batchEndIndex = 0;
        var fileToSendLength = 0;
        var batchedFileToBeSent = 0;
        var batchedTaskErrorsCount = 0;


        return {
            getOrders:getOrders,
            getStats:getStats,
            getAuthUserCategories: getAuthUserCategories,
            makeReadable :  makeReadable,
            loader:loader,
            Modal : Modal,
            Alert : Alert,
            CsvProcessor: CsvProcessor,
            Helpers : Helpers,
            download:download,
            convertToCSV:convertToCSV,
            initializeBatchTask: batchTaskInit,
            isBatchTaskComplete: isBatchTaskComplete,
            finishBatchTask: finishBatchTask,
            arrayColumn: array_column,
            batchedTaskErrorsCount: batchedTaskErrorsCount,
            batchedFileToBeSent: batchedFileToBeSent,
            batchFileSentCounter: batchedFilesSentCounter,
            getAccessTokenUrl: getAccessTokenUrl

        };

        function batchTaskInit(sendBatchFileFunction, fileData, sizeofBatchedFile) {
            fileToSendLength = fileData.length;
            sizeofBatchedFile = sizeofBatchedFile || 1000; // Todo: make this an env variable
            batchEndIndex = sizeofBatchedFile;
            batchedFileToBeSent = fileData.slice(batchStartIndex, batchEndIndex);
            progressBar.setHeight('5px');
            progressBar.set(progressBarOffset);
            noOfFilesToBeSent = Math.ceil(fileToSendLength/sizeofBatchedFile);

            for (var count = 1; count <= noOfFilesToBeSent; count++) {
                sendBatchFileFunction(batchedFileToBeSent);
                batchStartIndex = batchEndIndex;
                if(count !== fileToSendLength-1) {
                    batchEndIndex += sizeofBatchedFile;
                }else {
                    batchEndIndex = fileToSendLength;
                }
                batchedFileToBeSent = fileData.slice(batchStartIndex, batchEndIndex);
            }
        }

        function isBatchTaskComplete(batchedFilesSentCounter) {
            progressBar.set(batchedFilesSentCounter/noOfFilesToBeSent * (100 - progressBarOffset));
            return noOfFilesToBeSent === batchedFilesSentCounter;
        }

        function finishBatchTask() {
             progressBar.complete();
             batchedFilesSentCounter = 0;
             noOfFilesToBeSent = 0;
             progressBarOffset = 0;
             batchStartIndex = 0;
             batchEndIndex = 0;
        }

        function getOrders(params) {
            return $req.getOrders(params).$promise;
        }

        function getStats() {
            return $req.getStats().$promise;
        }

        function getAuthUserCategories() {
            if(typeof ShqAdmin == 'undefined' || ShqAdmin.categories == null) {return [];}
            var categories = [];
            ShqAdmin.categories.forEach(function (v) {
                categories.push(v.entity_id);
            });
            return categories;
        }

        function makeReadable(str, special_char) {
             return str.split(special_char).join(' ');
        }

        function loader() {
            return {
                hide: function () {
                    $rootScope.$broadcast('loader', {show:false});
                },
                show:function () {
                    $rootScope.$broadcast('loader', {show:true});
                }
            }
        }

            function convertToCSV(objArray) {

                if(!(objArray instanceof Array)) return '';

                var array = typeof objArray != 'object' ? JSON.parse(objArray) : objArray;
                var str = '';

                if(str == ''){
                    var headers = '';
                    for (var index in array[0]) {
                        if (headers != '') headers += ','
                        headers += index;
                    }
                    str += headers + '\n';
                }

                for (var i = 0; i < array.length; i++) {
                    var line = '';

                    for (var index in array[i]) {
                        if (line != '') line += ','
                        line += array[i][index];
                    }
                    str += line + '\n';
                }
                return str;
            }

        function Modal() {
            return {
                show:function (template_url,data, buttons) {
                    var cache_control = (typeof data.cacheView != 'undefined' && data.cacheView == true) ? '' : "?ed=" + Math.random();
                    if(typeof buttons != 'undefined' && buttons.length > 0) {
                        $rootScope.$broadcast('modal', {template:template_url + cache_control, data:data, buttons : buttons});
                    }else{
                        $rootScope.$broadcast('modal', {template:template_url + cache_control, data:data});
                    }
                },
                close:function () {
                    $rootScope.$broadcast('modal', {template:null, data:null});
                }
            }
        }

        function Errors(type) {
            return {
                show:function (additionalMessage) {
                    switch(type) {

                    }
                }
            }
        }

        function array_column(list, column, indice){
            var result;

            if(typeof indice != "undefined"){
                result = {};

                for(var key in list)
                    result[list[key][indice]] = list[key][column];
            }else{
                result = [];

                for(var key in list)
                    result.push( list[key][column] );
            }

            return result;
        }

        function Alert() {
            return {
                show:function (message, config) {
                    var _message = 'undefined' != typeof message && typeof message != 'object' && message.trim().length > 0 ? message :
                        (typeof message.message != 'undefined') ? message.message:  Definitions.Errors.NetworkError;
                    $rootScope.$broadcast('alert', {message:_message, config:config, show:true});
                },
                close: function (alert_id) {
                    $rootScope.$broadcast('alert', {alert_id: alert_id, show:false});
                }
            }
        }

        function CsvProcessor () {
            return {
                detectColCount: function (data_item) {
                    return data_item.meta.fields.length;
                },

                detectColHeaders: function (data_item) {
                    var hs = data_item.meta.fields;
                    if (!hs || typeof hs == 'undefined') {
                        return [];
                    }
                    var purified = [];
                    for (var t = 0; t < hs.length; t++) {
                        purified.push(this.replaceAllRegExp(hs[t], '"', ''));
                    }
                    return purified;
                },

                isArrayDiff: function (arr1, arr2){
                    if (arr1.length != arr2.length) {
                        return true;
                    }
                    var diff = [];

                    var pivot = arr1;
                    var fulcrum = arr2;

                    for (var i = 0; i < pivot.length; i++) {
                        var key = this.replaceAllRegExp(pivot[i], '"', '');//  pivot[i].toString().replace();
                        var key2 = this.replaceAllRegExp(fulcrum[i], '"', '');

                        if (key == key2) {
                            diff.push(key2);
                        }
                    }
                    return !((diff.length == pivot.length) && (diff.length == fulcrum.length));
                },

                replaceAllRegExp: function (subject, search, replacement) {
                    var target = subject.toString();
                    return target.replace(new RegExp(search, 'g'), replacement);
                }
            }
        }

        function Helpers() {
            return {
                hasRole: function (role_name) {
                    var response = false;
                    ShqAdmin.roles.forEach(function(role) {
                        if(role.name == role_name && role.status == '1') {
                            response = true;
                        }
                    });
                    return response;
                }
            }
        }

        function getAccessTokenUrl(token){
            return $req_access.update({accessToken: token}).$promise;
        }

        function download (content, fileName, mimeType) {
            var a = document.createElement('a');
            mimeType = mimeType || 'application/octet-stream';

            if (navigator.msSaveBlob) { // IE10
                return navigator.msSaveBlob(new Blob([content], { type: mimeType }), fileName);
            } else if ('download' in a) { //html5 A[download]
                a.href = 'data:' + mimeType + ',' + encodeURIComponent(content);
                a.setAttribute('download', fileName);
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                return true;
            } else { //do iframe dataURL download (old ch+FF):
                var f = document.createElement('iframe');
                document.body.appendChild(f);
                f.src = 'data:' + mimeType + ',' + encodeURIComponent(content);

                setTimeout(function() {
                    document.body.removeChild(f);
                }, 300);
                return true;
            }
        }
    }])
    .factory('SharedData', function(){
        var shareData = {};
        var unsetOnGet = false;
        function set(data, _unsetOnGet) {
            shareData = data;

            if (typeof _unsetOnGet !== 'undefined'){
                unsetOnGet = _unsetOnGet;
            }
        }
        function get(){
            var data = shareData;
            if (unsetOnGet){
                shareData = {};
            }
            return data;
        }
        return {
            get: get,
            set: set
        }
    })
    .service('SlackReporter',['$resource', function($resource) {
        var $req = $resource("https://slack.com/api/chat.postMessage?token=xoxp-2480872922-2484542461-73210245586-cdc133c169&username=SHQ-BugReporter&icon_url=http://shqadmin.igbimo.com/ui/mmenu/assets/images/logo.png&channel=%23shq-dev-pr&text=:message&as_user=false&pretty=1",{},{
            report:{method:'POST', isArray:false, params:{message:'@message'}}
        });
        return {
            Bug:function (obj) {
                //If any formatting is needed do it here
                var msg = obj.message;
                return $req.report({message:msg}).$promise;
            }
        }
    }])
    .factory('Definitions',[function () {
        return {
            NetworkStatus: {
                SUCCESS: 'success',
                ERROR: 'error',
            },
            Errors: {
                NetworkError: "This request cannot be completed. Please verify you have good connectivity."
            },
            Products: {
                FulfilmentTypes:{
                    CWK:'2',
                    SHQ:'1'
                },
                Types: {
                    PHYSICAL:1,
                    DIGITAL:2,
                    GROCERIES:3
                },
                TypesId : {
                    SIMPLE : 'simple',
                    VIRTUAL : 'virtual'
                },
                Status : {
                    PRODUCT_STATUS_CODE_ENABLED : 1,
                    PRODUCT_STATUS_CODE_DISABLED : 2,
                    PRODUCT_STATUS_CODE_PENDING : 3,
                    PRODUCT_STATUS_CODE_FIX : 4,
                    PRODUCT_STATUS_CODE_DISCARD : 5
                },
                FormFields: {
                    FulfilmentTypes: [
                        { name: 'SHQ'},
                        { name: 'CWK'}
                    ],
                    Status: [
                        { name: 'enabled'},
                        { name: 'pending'},
                        { name: 'disabled'},
                        { name: 'fix'},
                        { name: 'discard'}
                    ]
                }
            },
            PaidService:{
                M_COMMERCE_SERVICE: '1'
            },
            Roles:{
                M_COMMERCE_ADMIN:'mcommerce_admin',
                FINANCE:'finance'
            },
            SettingTypes:{
                VACATION:1,
                SUSPENSION:2,
                NOTIFICATION:5,
                PRODUCTS:11,
                CUSTOMER:6
            },
            SettingEntity:{
                MERCHANT: 1,
                PRODUCT: 2,
                CATEGORY: 3
            },
            InvoiceStatuses: {
                PAID:3
            },
            WebStores: {
                web_stores: [
                    {
                        id: 1,
                        name: 'Physical Web store'
                    },
                    {
                        id: 2,
                        name: 'Groceries Web store'
                    },
                    {
                        id: 4,
                        name: 'Food web store'
                    }
                ]
            },
            FIELDTYPES: {
                NUMBER: 'number',
                RANGE: 'range',
                FLAG: 'flag',
                STRING: 'string'
            },
            FIELDTYPESVALUES: {
                NUMBER: 3,
                RANGE: 1,
                FLAG: 2,
                STRING: 4
            },
            FORMERROR : {
                INCOMPLETE_FIELDS : 'Please fill in all required fields',
                STRING: 'string'
            },
            SubscriptionActions :{
                DASH:'dash',
                REGISTER:'bank',
                FREE:'free'
            },
            InventoryActions: {
                VIEW: "view",
                ADD: "add",
                CREATE: "create",
                DELETE: "delete",
                UPDATE: "update",
                REMOVE: "remove"
            },
            MerchantSettings:{
                PAYOUT_THRESHOLD_SETTING : 12
            }
        }
    }])
    .service('AUTHModifier',['$rootScope','Definitions','$location', function ($rootScope, Definitions, $location) {
        var service = this;
        var requestPayload= {};
        service.request = function(config){
            requestPayload.data = config.data;
            requestPayload.method = config.method;
            if(typeof config.synchronous != 'undefined' && config.synchronous) {
                $rootScope.$broadcast('loader', {show:true});
            }
            return config;
        };
        service.response = function(response) {
            var bounce_codes = ['E0130'];
            var logout_codes = ['E0009'];
            var red_alert_codes = ['F0001', 'F0003'];

            if((typeof response.data.message != 'undefined' && response.data.message != null &&
                typeof response.data.message.code != 'undefined' &&
                logout_codes.indexOf(response.data.message.code) > -1 ) || (
                    typeof response.data != 'undefined' &&
                    typeof response.data.code != 'undefined' &&
                    logout_codes.indexOf(response.data.code) > -1
                )) {
                location.reload();
                return response;
            }

            if(typeof response.data.message != 'undefined' && response.data.message != null &&
                typeof response.data.message.code != 'undefined' &&
                bounce_codes.indexOf(response.data.message.code) > -1 ) {
                var originalData = response.data;
                var _message = typeof originalData.message.message == 'undefined' ?
                    Definitions.Errors.NetworkError
                    :originalData.message.message;
                response.data = {access_status:'access_denied', status:'error', message:_message, previous:originalData};
                response.status = 403;

            }

            if(logout_codes.indexOf(response.data.code) > -1) {

                $location.reload();
            }else{
                if(response.data.status == 'error' && red_alert_codes.indexOf(response.data.code) > -1 ) {
                    var _msg = [];
                    var params = response.config.url.split('?');
                    var req_param = "";
                    if(params.length > 1) {
                        req_param = params[1].split('&').join('\n');
                    }
                    _msg.push("*SHQ Admin Front End Spotted some errors* ");
                    _msg.push("*ENVIRONMENT:* `" + __Config.env + "`");
                    _msg.push("*USER's NAME:* `" + ShqAdmin.profile.first_name + " " + ShqAdmin.profile.last_name + "`");
                    _msg.push("*USER's EMAIL:* `" + ShqAdmin.profile.email + "`");
                    _msg.push("*USER's ID:* `" + ShqAdmin.profile.id + "`");
                    _msg.push("*Method:* `" + response.config.method + "`");
                    _msg.push("*URL:* `" + encodeURI(params[0])+"`");
                    if(req_param.length > 0) {
                        _msg.push("*Request Data:* ```\n" + (req_param) + "```");
                    }
                    _msg.push("*OUTGOING DATA:* ```" + JSON.stringify(requestPayload) + "```");
                    _msg.push("*INCOMING DATA:* ```" + JSON.stringify(response.data) + "```");
                    var _final_msg = _msg.join('\n').replace('&', '&amp;');
                    _final_msg = _final_msg.replace('<','&lt;');
                    _final_msg = _final_msg.replace('>','&gt;');
                    $rootScope.$broadcast('report', {payload: _final_msg});


                }
            }
            if(typeof response.config.synchronous != 'undefined' && response.config.synchronous) {
                $rootScope.$broadcast('loader', {show:false});
            }

            return response;
        };
    }]);


    utilService.factory('CategoryCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('categoryCache');
    }]);

}();