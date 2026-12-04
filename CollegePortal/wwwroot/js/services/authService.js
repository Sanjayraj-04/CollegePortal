angular.module('collegeApp').factory('authService', ['$http', 'API', function ($http, API) {
    var svc = {};

    svc.register = function (user) { return $http.post(API + '/auth/register', user); };

    svc.login = function (creds) {
        return $http.post(API + '/auth/login', creds).then(function (res) {
            svc.setSession(res.data);
            return res.data;
        });
    };

    svc.setSession = function (data) { localStorage.setItem('session', JSON.stringify(data)); };
    svc.getSession = function () {
        var raw = localStorage.getItem('session');
        return raw ? JSON.parse(raw) : null;
    };
    svc.isLoggedIn = function () { return !!svc.getSession(); };
    svc.isTeacher = function () { var s = svc.getSession(); return !!s && s.role === 'Teacher'; };
    svc.logout = function () { localStorage.removeItem('session'); };

    return svc;
}]);