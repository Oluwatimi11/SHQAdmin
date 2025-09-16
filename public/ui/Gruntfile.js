module.exports = function (grunt) {

    grunt.initConfig({
        pkg: grunt.file.readJSON('package.json'),
        assemble: {
            options: {
                layout: 'default.hbs',
                layoutdir: 'layout',
                partials: 'includes/*.hbs',
                data: 'data/*.hbs',
                ext: '.html',
                flatten: true,
                plugins: ['permalinks']
            },
            site: {
                options: {
                    data: ['data/**/*.{json,yml}'],
                },
                src: ['template/*.hbs'],
                dest: 'html/',
                files: {'html/': ['template/*.hbs']}
            }
        },
        watch: {
            scripts: {
                files: ['template/*.hbs', 'layout/*.hbs', 'includes/*hbs', 'data/*.hbs'],
                tasks: [ 'assemble', 'ipsum'],
                options: {
                    reload: true
                }
            },
        },
    });

    grunt.config('ipsum.store', {
        dest : 'data/store.json',

        template : {
                stores :{
                    storename : '{%= ipsum.companyName %}',
                    id : '{%= ipsum.zipCodeFormat(0) %}',
                    owner : '{%= ipsum.name %}',
                    label : 'success',
                    created : '{%= grunt.template.date(847602000000, "yyyy-mm-dd") %}',
                    email : '{%= ipsum.email %}',
                    status : 'open',
                    phone : '{%= ipsum.phoneNumber(1) %}'
            }
        },
        repetitions : {
            'stores' : 30
        }

    });
    grunt.config('ipsum.product', {
        dest : 'data/product.json',

        template : {
            products :{
                name : '{%= ipsum.bs %}',
                sku : '{%= ipsum.zipCodeFormat(0) %}',
                store : '{%= ipsum.companyName %}',
                created : '{%= grunt.template.date(847602000000, "yyyy-mm-dd") %}',
                lastUpdated : '{%= grunt.template.date(1276020082773, "yyyy-mm-dd") %}',
                status : 'warning',
                unitPrice : '{%= ipsum.zipCodeFormat(0) %}',
                image:  '{%= ipsum.loremPixel %}',
                brand: '{%= ipsum.domainWord %}',
            }
        },
        repetitions : {
            'products' : 20
        }

    });

    grunt.config('ipsum.order', {
        dest : 'data/order.json',

        template : {
            orders :{
                name : '{%= ipsum.name %}',
                sku : '{%= ipsum.zipCodeFormat(0) %}',
                store : '{%= ipsum.companyName %}',
                created : '{%= grunt.template.date(847602000000, "yyyy-mm-dd") %}',
                lastUpdated : '{%= grunt.template.date(1276020082773, "yyyy-mm-dd") %}',
                status : 'warning',
                unitPrice : '{%= ipsum.zipCodeFormat(0) %}',
                image:  '{%= ipsum.loremPixel %}',
                brand: '{%= ipsum.domainWord %}',
                email: '{%= ipsum.email(1) %}',
                phone: '{%= ipsum.phoneNumber(1) %}'
            }
        },
        repetitions : {
            'orders' : 20
        }

    });

    grunt.loadNpmTasks('grunt-contrib-sass');
    grunt.registerTask('default', ['sass']);
    grunt.loadNpmTasks('grunt-contrib-watch');
    grunt.loadNpmTasks('grunt-assemble');
    grunt.loadNpmTasks('grunt-ipsum');

}