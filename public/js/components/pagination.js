/**
 * Created by itunu.babalola on 5/12/17.
 */
!function () {
    var app = angular.module('ShqAdmin');

    app.component('pagination', {
        templateUrl : '/views/genericcomponent/pagination.html',
        bindings : {
            onPaginationClick:'&',
            totalRecord:'<',
            noOfCells:'<',
            rangeOfSizes:'<',
            onChangePageSize:'&'
        },
        controller:['$scope', function ($scope) {
            var ctrl = this;
            ctrl.current_page = 1;
            ctrl.current_cell = 1;
            ctrl.pagination = {};
            ctrl.total_record = null;
            ctrl.row_per_page = 20;
            ctrl.no_of_cells =  [];
            ctrl.no_of_possible_cells = null;
            ctrl.no_of_possible_pages = null;
            ctrl.next_enabled = false;
            ctrl.previous_enabled = false;
            ctrl.range_of_size = null;

            ctrl.$onInit = function() {
                ctrl.total_record =   ctrl.totalRecord;
                ctrl.no_of_possible_cells = Math.ceil(ctrl.total_record/ ctrl.row_per_page);
                ctrl.no_of_possible_pages = Math.ceil(ctrl.no_of_possible_cells/ctrl.noOfCells);
                ctrl.range_of_sizes = (typeof ctrl.rangeOfSizes == 'undefined') ? [20,50,100,500,1000] :ctrl.rangeOfSizes ;
                resetPointers();

            };

            ctrl.$onChanges =  function (changesObj) {
                ctrl.$onInit();
            };

            ctrl.next = function(){
                ctrl.current_page++;
                resetPointers();
            };

            ctrl.previous = function () {
                ctrl.current_page --;
                resetPointers();
            };

            ctrl.fetchPage = function (page) {
                ctrl.current_cell = page;
                ctrl.onPaginationClick({page:page - 1});
            };

            ctrl.changePageSize = function (count) {
                ctrl.row_per_page = count;
                ctrl.onChangePageSize({count:count});
                ctrl.$onInit();
            };

            function resetPointers() {
                ctrl.no_of_cells = [];
                var r = ctrl.no_of_possible_cells - (ctrl.noOfCells  * (ctrl.current_page -1));
                ctrl.no_of_cells_to_display = (r < ctrl.noOfCells ) ? r: ctrl.noOfCells ;
                ctrl.no_of_cells[ctrl.no_of_cells_to_display - 1] =  1;
                ctrl.previous_enabled = ctrl.current_page > 1 ;
                ctrl.next_enabled = ctrl.current_page < ctrl.no_of_possible_pages ;
                //ctrl.fetchPage((ctrl.current_page - 1) * ctrl.noOfCells + 1);

            }


        }],
        controllerAs: 'ctrl'
    });
}();