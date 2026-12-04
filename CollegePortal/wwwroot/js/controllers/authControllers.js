angular.module('collegeApp')
    .controller('NavController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.isLoggedIn = authService.isLoggedIn;
        $scope.session = authService.getSession;
        $scope.logout = function () { authService.logout(); $location.path('/login'); };
    }])
    .controller('LoginController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.creds = {};
        $scope.error = '';
        $scope.login = function () {
            authService.login($scope.creds).then(
                function () { $location.path('/courses'); },
                function (err) { $scope.error = (err.data && err.data.message) || 'Login failed'; }
            );
        };
    }])
    .controller('RegisterController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.user = { designation: 'Student' };
        $scope.error = '';
        $scope.register = function () {
            authService.register($scope.user).then(
                function () { $location.path('/login'); },
                function (err) { $scope.error = (err.data && err.data.message) || 'Registration failed'; }
            );
        };
    }]);