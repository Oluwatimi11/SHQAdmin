/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var storeService = angular.module('ShqAdmin');

    storeService.service('StoreService', ['$resource' , 'StoreCache', function($resource, StoreCache) {
        var $merchant = $resource('/backyard/api/shqmw/v3/merchants/:action?page=:page&count=:count&fields=:fields&filters=:filters&embed=:embed&:order_by',{}, {
            getAllByFilter : {isArray:false,synchronous:true, method:'GET', cache:StoreCache, params: {fields:'@fields',filters:'@filters',embed:'@embed',page:'@page',count:'@count',order_by :'order_by=registered_at desc'}},
            getStoreDetail : {isArray:false, synchronous:true, method:'GET',cache:StoreCache, params: {action:'@action'}},
            updateMerchantSettings :{synchronous:true, method:'PUT' , cache:StoreCache, params:{action:'settings'}}
        });

        var $merchantSettings = $resource('/backyard/api/shqmw/v3/settings',{},{
            getAllMerchantSettings :{isArray:false,synchronous:true, method:'GET', cache:StoreCache,params:{}},

        });

        var $preferredLocation = $resource('/backyard/api/shqmw/v3/merchants/:merchant_id/preferredpickup',{},{
            getPreferredPickUpLocation :{isArray:false,synchronous:false, method:'GET', cache:StoreCache,params:{merchant_id:'@merchant_id'}}

        });

        var $kPayAccess = $resource('/backyard/api/shqmw/v3/merchants/updatekpay',{},{
            updateKpayAccess :{isArray:false,synchronous:false, method:'PUT', cache:StoreCache,params:{}}

        });

        return {
            getAllByFilter:getAllByFilter,
            getStoreDetail:getStoreDetail,
            getAllMerchantSettings:getAllMerchantSettings,
            updateMerchantSettings: updateMerchantSettings,
            getPreferredPickUpLocation:getPreferredPickUpLocation,
            updateKpayAccess: updateKpayAccess

        };
        
        function getAllByFilter(params) {
            return $merchant.getAllByFilter(params).$promise;
        }
        
        function getStoreDetail(params) {
            return $merchant.getStoreDetail(params).$promise;
        }

        function getAllMerchantSettings(params){
            return $merchantSettings.getAllMerchantSettings(params).$promise;
        }

        function updateMerchantSettings(params){
            return $merchant.updateMerchantSettings(params).$promise;
        }

        function getPreferredPickUpLocation(params) {
            return $preferredLocation.getPreferredPickUpLocation(params).$promise;
        }

        function updateKpayAccess(params) {
            return $kPayAccess.updateKpayAccess(params).$promise;
        }
    }]);
    storeService.service('DeliverySettingsService', ['$resource','StoreDeliveryCache', function($resource,StoreDeliveryCache){

        var $req = $resource('/backyard/api/shqmw/v3/merchants/:store_id/shippingrates',{}, {
            getStoreRates : {isArray:false, cache:StoreDeliveryCache, method:'GET',synchronous:true, params: {merchant_id:'@store_id'}}
        });
        var $req2 = $resource('/backyard/api/shqmw/v3/merchants/:store_id/shippingrates',{}, {
            getStoreRates : {method:'PUT', synchronous: true, params: {store_id:'@store_id'}}
        });
        return {
            getStoreRates: getStoreRates,
            saveStoreRates : saveStoreRates
        };
        function getStoreRates(params){
            return $req.getStoreRates(params).$promise
        }
        function saveStoreRates(params){
            return $req2.getStoreRates(params).$promise
        }

    }]);
    storeService.service('MerchantSettingsService', ['$resource','MerchantSettingsCache', function($resource,MerchantSettingsCache){

        var $merchantSettings = $resource('/backyard/api/shqmw/v3/merchants/:store_id/:action?fields=:fields&filters=:filters&embed=:embed',{}, {
            getStoreSettings : {isArray:false , method:'GET', synchronous: true, cache:MerchantSettingsCache, params: {store_id:'@store_id',filters:'@filters',embed:'@embed',action:'settings'}},
            updateStoreSettings :{ method:'PUT' , synchronous :true , cache:MerchantSettingsCache , params: {store_id:'@store_id',setting:'@setting',action:'settings'}},
            updateStoreDetails:{method:'PUT',synchronous:true,cache:MerchantSettingsCache,params:{store_id:'@store_id'}}
        });
        var $allSettings = $resource('/backyard/api/shqmw/v3/settings',{},{
            getAllMerchantSettings :{isArray:false,synchronous:true, method:'GET', cache:MerchantSettingsCache,params:{}},

        });
        return {
            getStoreSettings: getStoreSettings,
            updateStoreSettings:updateStoreSettings,
            getAllSettings:getAllSettings,
            updateStoreDetails:updateStoreDetails
        };
        function getStoreSettings(params){
           params.embed = "setting";
            params.fields = "*,setting.*";
            return $merchantSettings.getStoreSettings(params).$promise;
        }

        function updateStoreSettings(params) {
            return $merchantSettings.updateStoreSettings(params).$promise;
        }
        function getAllSettings(params) {
            return $allSettings.getAllMerchantSettings(params).$promise;
        }

        function updateStoreDetails(params) {
           return $merchantSettings.updateStoreDetails(params).$promise;
        }

    }]);

    storeService.service('StoreUtility', ['$resource','SuspensionReasonCache', function ($resource, SuspensionReasonCache) {
        var $req = $resource('/backyard/api/shqmw/v3/storeutility/:action',{}, {
            updateStatus : {isArray:false, method:'POST',synchronous:true, params: {action:'@action'}}
        });

        var $req_2 = $resource('/backyard/api/shqmw/v3/storeutility/selffulfil/:action',{}, {
            updateStatus : {isArray:false, method:'POST',synchronous:true, params: {action:'@action'}}
        });
        
        var $req_reasons = $resource('/backyard/api/shqmw/v3/reasons/RC10045/options',{},{
            options:{isArray:false, method:'GET',synchronous:false, cache:SuspensionReasonCache}
        });

        return  {
            updateStore:updateStore,
            getSuspensionReasons: getSuspensionReasons,
            updateSelfFulfil: updateSelfFulfil
        };
        
        /* This is can be used for some specific update tasks.*/

        function suspend(param) {

            param.action = 'suspend';
            return $req.updateStatus(param).$promise;
        }

        function open(param) {
            param.action = 'open';
            return $req.updateStatus(param).$promise;
        }

        function close(param) {
            param.action = 'close';
            return $req.updateStatus(param).$promise;
        }
        
        function getSuspensionReasons() {
            return $req_reasons.options().$promise;
        }

        /***
         * Locked down to these statuses
         * @param status
         * @param param
         * @returns {*}
         */
        function updateStore(status, param) {
            if(['close', 'open', 'suspend'].indexOf(status) < 0) {return null;}
            if('open' == status) {
                delete param.reason_id;
                delete param.comment;
                delete param.scheduled_at;
            }
            if('close' == status) {
                delete param.scheduled_at;
            }
            param.action = status;
            return $req.updateStatus(param).$promise;
        }

        function updateSelfFulfil(status, param) {
            if(['enable', 'disable'].indexOf(status) < 0) {return null;}
            param.action = status;
            return $req_2.updateStatus(param).$promise;
        }

    }]);

    storeService.factory('StoreDeliveryCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('storeDeliveryCache');
    }]);

    storeService.factory('StoreCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('storeCache');
    }]); 
    
    storeService.factory('SuspensionReasonCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('suspensionReasonCache');
    }]);
    storeService.factory('MerchantSettingsCache',['$cacheFactory' , function ($cacheFactory) {
        return $cacheFactory('merchantSettingsCache');
    }]);

    storeService.service('PaidServiceManager', ['$resource', function ($resource) {
        var $req = $resource('/backyard/api/shqmw/v3/merchants/:store_id/services/:service_id/:primary_action', {}, {
            payService:{method:'PUT',synchronous:true, params:{
                primary_action:'pay',
                service_id:'@service_id',
                store_id:'@store_id'
            }}
        });

        return  {
            payService:payService
        };

        function payService(params) {
            return $req.payService(params).$promise
        }

    }]);

    storeService.service('WalletService', ['$resource','WalletCache', function($resource,WalletCache){

        var $req = $resource('/backyard/api/shqmw/v3/merchants/:store_id/wallet/:action?filters=:filter&page=:page',{}, {
            query: {method:'GET', cache:WalletCache, synchronous: true, params: {
                store_id:'@store_id',
                action:'@action'
            }}
        });

        var $postData = $resource('/backyard/api/shqmw/v3/wallet/:action',{}, {
            updateMerchants: {
                method: 'POST',
                isArray:false,
                synchronous: true, params: {
                    action: '@action'
                }
            }
        });
        var $postnewData = $resource('/backyard/api/shqmw/v3/merchants/wallet/payout/:action?&fields=:fields&filters=:filters&embed=:embed',{},{
            updatePayoutSetting: {
                method:'POST',cache:WalletCache, synchronous:true,
                isArray:false,
                params: {
                    action:'@action'
                }
            }
        });

        var $getPendingWalletRepayment = $resource('/backyard/api/shqmw/v3/wallet/payments/failed',{},{
            pendingWalletRepayments:{isArray:false, method:'GET',synchronous:true, cache:WalletCache}
        });

        var $postWalletRepayment = $resource('/backyard/api/shqmw/v3/wallet/repay',{},{
            walletRepayments:{isArray:false, method:'GET',synchronous:false, cache:WalletCache}
        });

        var $downloadAllFailedWalletRepayments = $resource('/backyard/api/shqmw/v3/wallet/payments/failed/download',{},{
            downloadAllFailedWalletRepayment:{isArray:false, method:'GET',synchronous:true, cache:WalletCache}
        });

        return {
            getSummary:getSummary,
            getHistory:getHistory,
            updateMerchantAccount:updateMerchantAccount,
            rescheduleWalletPayment:rescheduleWalletPayment,
            getOutstandingWalletPayments:getOutstandingWalletPayments,
            downloadFailedWalletPayments:downloadFailedWalletPayments,
            blockMerchantPayout:blockMerchantPayout,
            unblockMerchantPayout:unblockMerchantPayout
        };

        function getOutstandingWalletPayments(){
            return $getPendingWalletRepayment.pendingWalletRepayments().$promise;
        }

        function downloadFailedWalletPayments(){
            return $downloadAllFailedWalletRepayments.downloadAllFailedWalletRepayment().$promise;
        }

        function rescheduleWalletPayment(){
            return $postWalletRepayment.walletRepayments().$promise;
        }

        function updateMerchantAccount(data, action_type, send_notification) {
            var param = {};
            param.action = action_type;
            param.data = data;
            param.send_notification = send_notification;
            return $postData.updateMerchants(param).$promise;
        }

        function getSummary(params) {
            return $req.query(params).$promise
        }

        function getHistory(params) {
            return $req.query(params).$promise
        }
        function blockMerchantPayout(data)
        {
            var param = {};
            param.merchant_ids = data;
            param.setting_id = 8; // Corresponding to the ID of the setting in the DB
            param.action = "block";
            return $postnewData.updatePayoutSetting(param).$promise;
        }
        function unblockMerchantPayout(data)
        {
            var params = {};
            params.merchant_ids = data;
            params.setting_id = 8;
            params.action = "unblock";
            return $postnewData.updatePayoutSetting(params).$promise;
        }

    }]);

    storeService.factory('WalletCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('walletCache');
    }]);
}();