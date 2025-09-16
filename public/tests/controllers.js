/**
 * Created by akin.akindolani on 6/13/16.
 */
describe('Controllers', function() {
    beforeEach(module('ShqAdmin'));
    var $controller;
    beforeEach(inject(function(_$controller_){ 
        //This injects the controller 
        $controller = _$controller_;
    }));
    
    //Begin test here
    describe('DashBoardController', function() {
        it('Sets the name to Boyewa', function() {

            var $scope = {};
            var cntlr = $controller('DashboardController', {$scope: $scope});
            expect($scope.name).toEqual('Boyewa');
        });
    });
});