angular.module('collegeApp').factory('courseService', ['$http', 'API', function ($http, API) {
    return {
        getAll: function () { return $http.get(API + '/courses'); },
        create: function (c) { return $http.post(API + '/courses', c); },
        update: function (c) { return $http.put(API + '/courses/' + c.id, c); },
        remove: function (id) { return $http.delete(API + '/courses/' + id); }
    };
}]);