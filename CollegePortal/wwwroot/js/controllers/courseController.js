angular.module('collegeApp').controller('CourseController',
    ['$scope', '$location', 'courseService', 'authService', function ($scope, $location, courseService, authService) {
        if (!authService.isLoggedIn()) { $location.path('/login'); return; }

        $scope.courses = [];
        $scope.error = '';
        $scope.form = {};
        $scope.isTeacher = authService.isTeacher();

        function load() {
            courseService.getAll().then(
                function (res) { $scope.courses = res.data; $scope.error = ''; },
                function () { $scope.error = 'Failed to load courses'; }
            );
        }

        $scope.edit = function (c) { $scope.form = angular.copy(c); };
        $scope.reset = function () { $scope.form = {}; };

        $scope.save = function () {
            var call = $scope.form.id ? courseService.update($scope.form) : courseService.create($scope.form);
            call.then(function () { $scope.reset(); load(); },
                function () { $scope.error = 'Save failed'; });
        };

        $scope.remove = function (id) {
            courseService.remove(id).then(load, function () { $scope.error = 'Delete failed'; });
        };

        load();
    }]);