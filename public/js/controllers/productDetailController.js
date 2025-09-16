/**
 * Created by akin.akindolani on 6/14/16.
 */

'use strict';

!function () {
    var app = angular.module('ShqAdmin.controllers');

    app.controller('productDetailController', ['$scope', 'ProductService', '$timeout', '$location','$routeParams','UtilsService','$sce','Definitions','DataService', function($scope, ProductService, $timeout,$location,$routeParams, UtilsService, $sce, Definitions, DataService) {
        var vm = this;
        vm.query = {};
        vm.Product = {};
        vm.ProductParentInfo = {};
        vm.ProductImages = {};
        vm.ProductSimples = {};
        vm.ExtractedAttributesHeaders = [];
        vm.primary_image = "";
        vm.primary_image_altered = false;
        vm.entity_id = $routeParams.product_id;
        vm.parent_entity_id = null;
        vm.previous_main_image = null;
        var excludedAttributes = ['size','color'];
         vm.OtherGeneralConfigAttributes = [];
        var ProductTypes = {
            CONFIG:'configurable',
            SIMPLE:'simple'
        };
        vm.product_type = null;

        vm.isConfig = function () {
            return vm.product_type == ProductTypes.CONFIG;
        };
        vm.removedAttributes = ['konga_fulfilment_type','brand_option_id','mainImageIndex'];
        vm.renderAsTrusted = function (htmlString) {
            return $sce.trustAsHtml(htmlString);
        };
        vm.shouldRenderValue = function (value_key) {
            return excludedAttributes.indexOf(value_key) >= 0;
        };

        vm.onListSorted = function (data) {
            var productImagesCopy = angular.copy(vm.ProductImages);
            var oldIndex  = productImagesCopy[data.oldIndex];
            productImagesCopy[data.oldIndex] = productImagesCopy[data.newIndex];
            productImagesCopy[data.newIndex] = oldIndex;
            vm.ProductImages = productImagesCopy;

            vm.primary_image = vm.ProductImages[0].image_name;

        };

        vm.goToSettings = function(){
            window.location.reload();
            $location.path('/products/detail/'+vm.entity_id+'/settings');
        }

        vm.goToDetail = function(){
            window.location.reload();
            $location.path('/products/detail/'+vm.entity_id);
        }

        DataService.getFulfilmentTypes().then(function(response){
            if(response.status == Definitions.NetworkStatus.SUCCESS) {
                vm.fulfilmentTypes = response.data;
            }
        });
        
        vm.editProductVariant = function (variant) {
            UtilsService.Modal().show('views/modal-templates/delete_prompt_modal.html',
                {title:"Confirmation",showDefaultButtons:true, buttons:[
                    ,{label:'Yes', class:'btn-primary',name:'logout', onClick:function(param) {
                        ProductService.deleteItem(variant).then(function (response) {
                            UtilsService.Modal().close();
                            //alert(JSON.stringify(response));
                        }, function (error) {
                            alert('error')
                        });
                    }}
                ]});
        };

        vm.updateMainImage = function () {
            var images = [];
            var len = vm.ProductImages.length;

            for(var i = 0; i < len; i++) {
                if(vm.ProductImages[i].image_name) {
                    images.push(vm.ProductImages[i].image_name);
                }
            }
            var main_image_index = images.indexOf(vm.primary_image);

            main_image_index = main_image_index < 0 ? 0:main_image_index;
            ProductService.updateProduct({images:images, mainImageIndex:main_image_index, product_id:vm.parent_entity_id}).then(function (response) {
                if(response.status == Definitions.NetworkStatus.SUCCESS) {
                    vm.previous_main_image = vm.primary_image;
                    UtilsService.Alert().show("Product main image updated successfully.", {type:'success', autoClose:true, timeout:5000})
                }else{
                    UtilsService.Alert().show(response.message, {type:'danger', autoClose:true, timeout:5000});
                }
            }, function () {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:3000});
            });
        };

        vm.setPrimaryImage = function (image) {
            vm.primary_image = image.image_name;
            vm.primary_image_altered = true;
        };
        
        vm.getFulfilmentType = function () {
            var fulfilment_type = vm.ProductParentInfo.fulfilment_type;
            var fulfilment_types = vm.fulfilmentTypes;
            var _type = Definitions.Products.FulfilmentTypes.SHQ;
            for(var d in fulfilment_types) {
                if(fulfilment_types[d].id == fulfilment_type) {
                    _type = fulfilment_types[d].name;
                    break;
                }
            }
            
            return _type;
        };

        vm.showFulfilmentOption = function (productInfo) {
            UtilsService.Modal().show('views/modal-templates/fulfilment_type_dropdown.html',
                {title:'Change Fulfilment Type',showDefaultButtons:false,
                    mscope:vm,/*scope of this passed into the modal*/
                    buttons:[
                    {label:'Update',name:'logout', onClick:function(param) {
                        var params = { fulfilment_type: param.fulfilment_type, product_id: vm.ProductParentInfo.entity_id };
                        ProductService.updateProduct(params).then(function (response) {
                            if (response.status == Definitions.NetworkStatus.SUCCESS) {
                                UtilsService.Modal().close();
                                location.reload();
                            }
                        }, function (error) {

                        });
                    }}
                ]});
        };
        
        $timeout(function () {
            ProductService.getDetail({product_id:vm.entity_id}).then(function(response){
                if(response.status == Definitions.NetworkStatus.SUCCESS){
                    vm.product_type = typeof response.data.parent != 'undefined' ? ProductTypes.CONFIG : ProductTypes.SIMPLE;
                    vm.ProductParentInfo = typeof response.data.parent != 'undefined' ? response.data.parent : response.data;
                    vm.ProductImages = typeof response.data.parent != 'undefined' ? response.data.images : response.data.images;
                    vm.ProductSimples = typeof response.data.parent != 'undefined' ? response.data.simples : [];
                    vm.parent_entity_id = typeof response.data.parent != 'undefined' ? response.data.parent.entity_id : vm.entity_id;
                    vm.primary_image = typeof response.data.main_image.image_name != 'undefined' ? response.data.main_image.image_name : vm.ProductImages[0].image_name;
                    vm.previous_main_image = typeof response.data.main_image.image_name != 'undefined' ? response.data.main_image.image_name : vm.ProductImages[0].image_name;
                    if(vm.product_type == ProductTypes.CONFIG && vm.ProductSimples.length > 0 ) {
                        var _extractedAttributesHeaders = []; //Performance enhancement trick :-)
                        var simple = vm.ProductSimples[0];
                        var other_general_attribute = [];
                        for(var d in simple.attribute) {
                            if(vm.removedAttributes.indexOf(simple.attribute[d].attribute) >= 0) { continue;}
                            if(excludedAttributes.indexOf(simple.attribute[d].attribute) > -1) {
                                _extractedAttributesHeaders.push(simple.attribute[d].attribute);
                                continue;
                            }
                            other_general_attribute.push(simple.attribute[d]);
                        }
                        vm.OtherGeneralConfigAttributes = other_general_attribute;
                        vm.ExtractedAttributesHeaders = _extractedAttributesHeaders;
                    }
                    vm.Product = response.data;
                }else{
                    var _message = Definitions.Errors.NetworkError;
                    if('previous' in response &&  typeof response.previous.message.message != 'undefined') {
                        _message = response.previous.message.message;
                    }else if(typeof response.message != 'undefined') {
                        _message = response.message;
                    }

                    UtilsService.Alert().show(_message, {type:'danger', autoClose:true, timeout:30000});
                }
            }, function (error) {
                UtilsService.Alert().show(Definitions.Errors.NetworkError, {type:'danger', autoClose:true, timeout:30000});
            });
        },10);

    }]);

}();
