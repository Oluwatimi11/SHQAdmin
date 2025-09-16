/**
 * Created by akin.akindolani on 6/13/16.
 */
describe('Filters', function() {

    beforeEach(module('ShqAdmin'));

    describe('reverse', function() {

        var reverse;
        beforeEach(inject(function($filter) {
            reverse = $filter('reverse', {});
        }));

        it('Should reverse the provided string', function() {
            expect(reverse('hello boye')).toBe('boye hello');
        });
    });

});