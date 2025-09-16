/**
 * Created by akin.akindolani on 6/15/16.
 */
'use strict';
!function() {
    var services = angular.module('ShqAdmin');

    services.factory('ConsignmentService',['$resource', '$cacheFactory','ConsignmentCache', function($resource,$cacheFactory,ConsignmentCache){
        var cache = ConsignmentCache;
        var $req =  $resource( '/backyard/api/stock_req/:action/:batch_number',
            {},
            {
                get: { cache: cache,synchronous:true, method: 'GET', isArray:false, params:{batch_number:'@batch_number', action:'@action', offset:'@offset',limit:'@limit', status:'@status', merchant_id:'@merchant_id',sort_by:'created_at',sort_order:'desc'} },
                update: {method:'PUT',synchronous:true, isArray:false, params:{batch_number:'@batch_number', action:'@action',status:'@status'}}
            }
        );
        
        var $req_shq = $resource('/backyard/api/shqmw/v3/batch/:type/:batch_number', {}, {
            getDetail: {cache: cache,synchronous:true, method: 'GET', isArray:false},
            updateDetail: {method:'PUT',synchronous:true, isArray:false, params:{batch_number:'@batch_number', type:'@action',status:'@status'}}
        });

        var $req2 = $resource('/backyard/api/shqmw/v3/warehouse/batch/:batch_type/:batch_number/notification',{}, {
            send_notification: {method:'POST', synchronous:true, isArray:false, params:{batch_number:'@batch_number', batch_type: '@batch_type'}}
        });



        return {
            getBoundList:getBoundList,
            getBatchList : getBatchList,
            getBatchDetail:getBatchDetail,
            updateBatch: updateBatch,
            sendNotification: sendNotification
        };


        function getInboundList(param)
        {
            param.action = 'inbound';
            var q = $req.get(param);
            return q.$promise;
        }
        function getOutboundList(param)
        {
            param.action = 'outbound';
            var q = $req.get(param);
            return q.$promise;
        }

        function getBoundList(type, param) {
            if(type == 'inbound') {
                return getInboundList(param);
            }else if(type == 'outbound') {
                return getOutboundList(param);
            }
        }

        function getBatchList(param) {
            
            param.status = 'accepted';
            param.action = 'inbound';
            var q = $req.get(param);
            return q.$promise;
        }

        function getBatchDetail(batch_number, type) {
            var param = {};
            param.batch_number = batch_number;
            param.type = type;
            var q = $req_shq.getDetail(param);
            return q.$promise;
        }

        function updateBatch(param) {
            param.updated_by = ShqAdmin.profile.email;
            var q = $req_shq.updateDetail(param);
            return q.$promise;
        }

        function sendNotification(batch_number, type){
            var param = {};
            param.batch_number = batch_number;
            param.batch_type = type;
            var q = $req2.send_notification(param);
            return q.$promise;
        }

    }]);
    
    /**
     * Caching Factory
     */
    services.factory('ConsignmentCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('consignmentCache')
    }]);

}();