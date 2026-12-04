angular.module('collegeApp', ['ngRoute'])
    .constant('API', '/api')
    .config(['$routeProvider', '$httpProvider', function ($routeProvider, $httpProvider) {
        $routeProvider
            .when('/login', { templateUrl: 'views/login.html', controller: 'LoginController' })
            .when('/register', { templateUrl: 'views/register.html', controller: 'RegisterController' })
            .when('/courses', { templateUrl: 'views/courses.html', controller: 'CourseController' })
            .otherwise({ redirectTo: '/login' });

        $httpProvider.interceptors.push('authInterceptor');
    }])
    .factory('authInterceptor', ['$q', '$window', function ($q, $window) {
        return {
            request: function (config) {
                var raw = localStorage.getItem('session');
                if (raw) {
                    config.headers = config.headers || {};
                    config.headers.Authorization = 'Bearer ' + JSON.parse(raw).token;
                }
                return config;
            },
            responseError: function (rejection) {
                if (rejection.status === 401 && !/auth\/login/.test(rejection.config.url)) {
                    localStorage.removeItem('session');
                    $window.location.hash = '#!/login';
                }
                return $q.reject(rejection);
            }
        };
    }]);