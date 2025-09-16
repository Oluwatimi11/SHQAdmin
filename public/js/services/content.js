
'use strict';
!function () {
    var contentService = angular.module('ShqAdmin');

    contentService.service('ContentService', ['$resource', function ($resource) {
        var req = $resource('/gateway/content/:endpoint', {}, {
            getBlocks: {synchronous: true, isArray: false, params: {endpoint: 'get_blocks'}},
            getBlock: {synchronous: true, isArray: false,  params: {endpoint: 'get_block'}},
            getSections: {synchronous: true, isArray: false,  params: {endpoint: 'get_sections'}},
            getSection: {synchronous: true,isArray: false,  params: {endpoint: 'get_section'}},
            getContent: {synchronous: true, isArray: false,  params: {endpoint: 'get_content'}},
            getContents: {synchronous: true, isArray: false,  params: {endpoint: 'get_contents'}},
            createBlock: {synchronous: true, isArray: false, params: {endpoint: 'create_block'}},
            updateBlock: {synchronous: true, isArray: false, params: {endpoint: 'update_block'}},
            createSection: {synchronous: true, isArray: false, params: {endpoint: 'create_section'}},
            updateSection: {synchronous: true, isArray: false, params: {endpoint: 'update_section'}},
            createContent: {synchronous: true, isArray: false, params: {endpoint: 'create_content'}},
            updateContent: {synchronous: true, isArray: false, params: {endpoint: 'update_content'}}
        });

        return {
            getBlocks : getBlocks,
            getBlock : getBlock,
            getSections : getSections,
            getSection : getSection,
            getContent : getContent,
            getContents : getContents,
            createBlock : createBlock,
            createSection : createSection,
            createContent : createContent,
            updateBlock : updateBlock,
            updateSection : updateSection,
            updateContent : updateContent
        };

        function getBlocks(params) {
            return req.getBlocks(params).$promise;
        }

        function getBlock(params) {
            return req.getBlock(params).$promise;
        }

        function getSections(params) {
            return req.getSections(params).$promise;
        }

        function getSection(params) {
            return req.getSection(params).$promise;
        }

        function getContent(params) {
            return req.getContent(params).$promise;
        }

        function getContents(params) {
            return req.getContents(params).$promise;
        }

        function createBlock(params) {
            return req.createBlock(params).$promise;
        }

        function createSection(params) {
            return req.createSection(params).$promise;
        }

        function createContent(params) {
            return req.createContent(params).$promise;
        }

        function updateBlock(params) {
            return req.updateBlock(params).$promise;
        }

        function updateSection(params) {
            return req.updateSection(params).$promise;
        }

        function updateContent(params) {
            return req.updateContent(params).$promise;
        }
    }]);
}();