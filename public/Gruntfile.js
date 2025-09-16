module.exports = function(grunt) {

    // Project configuration.
    grunt.initConfig({
        pkg: grunt.file.readJSON('package.json'),
        concat: {
            cssfiles: {
                src: [
                    'ui/base/src/less/weight/weight.less',
                    'js/libs/nvd3/nv.d3.min.css'
                ],
                dest: 'css/nv.d3.min.css'
            },
            libraries : {
                src: [
                    'js/libs/d3/d3.min.js',
                    'js/libs/nvd3/nv.d3.min.js',
                    'js/libs/csvparser/papaparse.min.js',
                    'js/libs/sortable/Sortable.min.js',
                    'js/Utils/*.js'
                ],
                dest: 'js/libs/builds/libs.min.js'
            },
            angular : {
                src:  [
                    'bower_components/angular/angular.js',
                    'bower_components/angular-route/angular-route.js',
                    'bower_components/angular-resource/angular-resource.js',
                    'bower_components/ngprogress/build/ngprogress.js',
                    'bower_components/textAngular/dist/textAngular-rangy.min.js',
                    'bower_components/textAngular/dist/textAngular-sanitize.min.js',
                    'bower_components/textAngular/dist/textAngular.min.js'
                ],
                dest:'js/angular.shq.js'
            },
            shq: {
                src:  [
                    'js/app.js',
                    'js/services/*.js',
                    'js/models/*.js',
                    'js/controllers/*.js',
                    'js/filters/*.js',
                    'js/components/*.js',
                    'js/directives/*.js'
                ],
                dest:'js/app.all.js',
            }
        },
        uglify: {
            options: {
                sourceMap: false,
                mangle: false,
                compress: false,
                banner: '/*! <%= pkg.name %> <%= grunt.template.today("yyyy-mm-dd") %> */\n'
            },
            build: {
                src: 'js/app.all.js',
                dest: 'js/app.min.js'
            },
            angular: {
                src: 'js/angular.shq.js',
                dest: 'js/angular.shq.min.js'
            }
        }
    });

    // Load the plugin that provides the "uglify" task.
    grunt.loadNpmTasks('grunt-contrib-concat');
    grunt.loadNpmTasks('grunt-contrib-uglify');

    // Default task(s).
    grunt.registerTask('default', ['concat','uglify']);
    grunt.registerTask('prod', ['concat','uglify']);

};