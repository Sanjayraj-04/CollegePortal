module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    files: [
      'node_modules/angular/angular.js',
      'node_modules/angular-route/angular-route.js',
      'node_modules/angular-mocks/angular-mocks.js',
      '../wwwroot/js/app.js',
      '../wwwroot/js/services/*.js',
      '../wwwroot/js/controllers/*.js',
      'specs/*.spec.js'
    ],
    browsers: ['ChromeHeadless'],
    reporters: ['progress'],
    singleRun: true
  });
};