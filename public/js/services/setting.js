/**
 * Created by itunu.babalola on 5/8/17.
 */
!function() {
    var settingService = angular.module('ShqAdmin');

    settingService.service('SettingsService', ['$resource' , 'SettingsCache', function($resource, SettingsCache) {
        var req  = $resource('/backyard/api/shqmw/v3/systemsettings',{},{
            getAllSettings :{
                method:'GET',
                isArray:false,
                cache:SettingsCache,
                params:{}
            },

            updateSettings : {
                method:'POST',
                isArray:false,
                params:{}
            }
        });

        return {
            getSettings:getSettings,
            updateSettings:updateSettings
        };


        function getSettings() {
            return req.getAllSettings().$promise;
        }

        function updateSettings(params) {
            return req.updateSettings(params).$promise;
        }

    }]);


    settingService.factory('SettingsCache', ['$cacheFactory', function ($cacheFactory) {
        return $cacheFactory('settingsCache')
    }]);

}();