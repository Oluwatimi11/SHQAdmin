/**
 * Created by damilare-konga on 10/24/16.
 */
!function() {
    var invoiceService = angular.module('ShqAdmin');

    invoiceService.service('InvoiceService', ['$resource' , 'InvoiceCache', function($resource, InvoiceCache) {
        var $req = $resource('/backyard/api/shqmw/v3/merchants/:store_id/invoices/:invoice_id/:action?fields=:fields&page=:page&order_by=:order_by&embed=:embed',{}, {
            getPending : { method: 'GET', isArray:false, cache: InvoiceCache, param :{
                store_id:'@store_id',
                action:'@action'
            }},
            getDetail: {
                method:'GET',
                isArray:false,
                synchronous:true,
                cache: InvoiceCache,
                param : {
                    invoice_id:'@invoice_id'
                }
            }
        });

        var $broadReq = $resource('/backyard/api/shqmw/v3/merchants/invoices?fields=:fields&page=:page&count=:count&order_by=:order_by&embed=:embed&filters=:filters',{},{
            getAll : {method:'GET', isArray:false, cache: InvoiceCache, param: {}}
        });

        var $invoiceReq = $resource('/backyard/api/shqmw/v3/invoice/:invoice_id/:action/:invoice_type',{},{
            updateInvoices : {method:'PUT', params: {action:'update'}},
            deleteInvoiceItem : {method:'PUT', synchronous:true, params: {action:'delete', invoice_id:'@invoice_id'}},
            createOrderInvoices : {method:'POST', params: {action:'create', invoice_type: 'orderinvoice'}},
            createRegularInvoices : {method:'POST', params: {action:'create', invoice_type: 'regular'}}
        });
        

        return {
            getAll:getAll,
            getDetail:getDetail,
            pending:pending,
            getDownloadLink:getDownloadLink,
            getAllInvoices:getAllInvoices,
            updateInvoices:updateInvoices,
            createInvoices:createInvoices,
            deleteInvoiceItem:deleteInvoiceItem
            
        };

        function getAll(param)
        {
            var q = $req.query({fields:'*', page:param.page, order_by:param.order_by, filters: param.filters});
            return q.$promise;
        } 
        
        function createInvoices(params, type) {
            if(type == 'regular') {
                var q = $invoiceReq.createRegularInvoices(params);
                return q.$promise;
            }else{
                var q = $invoiceReq.createOrderInvoices(params);
                return q.$promise;
            }
        }

        function getDetail(params) {
            var q = $req.getDetail(params);
            return q.$promise;
        }

        function updateInvoices(params)
        {
            var q = $invoiceReq.updateInvoices(params);
            return q.$promise;
        }
        
        function deleteInvoiceItem(params) {
            var q = $invoiceReq.deleteInvoiceItem(params);
            return q.$promise;
        }

        function pending(params)
        {
            var q = $req.getPending(params);
            return q.$promise;
        }

        function getDownloadLink(param)
        {
            var q = $req.query({invoice_id: param.invoice_id, action: 'download'});
            return q.$promise;
        }

        function getAllInvoices(params) {
            params.embed = "merchant,officer";
            params.fields = "*,merchant.access_kpay,merchant.title, merchant.firstname,merchant.lastname,merchant.merchant_id, merchant.shop_name, officer.email";
            params.order_by = 't.date_to_invoice desc';
            var q = $broadReq.getAll(params);
            return q.$promise;
        }

    }]);

    invoiceService.service('InvoiceSettingsService', ['$resource','InvoiceCache', function ($resource, InvoiceCache) {
        var $invoiceSettingReq = $resource('/backyard/api/shqmw/v3/invoice/settings/:action',{},{
            getAll : {method:'GET', isArray:false, synchronous:true, cache: InvoiceCache, params: {action:'index'}},
            updateSetting: {method:'PUT', synchronous:true, params: {action:'update'}}
        });

        return {
            getAll: getAll,
            updateSetting: updateSetting
        };

        //Internal Functions
        function getAll() {
            var q = $invoiceSettingReq.getAll();
            return q.$promise;
        }

        function updateSetting(param) {
            var q = $invoiceSettingReq.updateSetting(param);
            return q.$promise;
        }
    }]);

    invoiceService.factory('InvoiceCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('invoiceCache')
    }]);

}();