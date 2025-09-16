module.exports = function () {
    "use strict";
    return {
            options: {
                layout: 'default.hbs',
                layoutdir: 'layout'
            },
            site: {
                options:{
                    layout: 'default.hbs'
                },
                src: ['template/*.hbs'],
                dest: 'html/'
            }
        }
};
