angular.module('collegeApp')
    .controller('NavController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.isLoggedIn = authService.isLoggedIn;
        $scope.session = authService.getSession;
        $scope.logout = function () { authService.logout(); $location.path('/login'); };

        var saved = 'light';
        try { saved = localStorage.getItem('theme') || 'light'; } catch (e) { }
        $scope.theme = saved;
        function applyTheme() {
            document.documentElement.setAttribute('data-bs-theme', $scope.theme);
            try { localStorage.setItem('theme', $scope.theme); } catch (e) { }
        }
        applyTheme();
        $scope.toggleTheme = function () { $scope.theme = $scope.theme === 'dark' ? 'light' : 'dark'; applyTheme(); };

        $scope.initials = function () {
            var s = authService.getSession();
            if (!s || !s.name) { return ''; }
            return s.name.split(' ').map(function (p) { return p.charAt(0); }).join('').substring(0, 2).toUpperCase();
        };
    }])
    .controller('LoginController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.creds = {};
        $scope.error = '';
        $scope.loading = false;
        $scope.showPw = false;
        $scope.registered = !!$location.search().registered;
        $scope.login = function () {
            $scope.loading = true;
            $scope.error = '';
            authService.login($scope.creds).then(
                function () { $scope.loading = false; $location.search({}).path('/courses'); },
                function (err) { $scope.loading = false; $scope.error = (err.data && err.data.message) || 'Login failed'; }
            );
        };
    }])
    .controller('RegisterController', ['$scope', '$location', 'authService', function ($scope, $location, authService) {
        $scope.user = { designation: 'Student' };
        $scope.confirm = '';
        $scope.today = new Date();
        $scope.error = '';
        $scope.loading = false;
        $scope.showPw = false;

        $scope.strength = function () {
            var p = $scope.user.password || '', s = 0;
            if (p.length >= 6) s++;
            if (p.length >= 10) s++;
            if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
            if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
            return s;
        };
        $scope.strengthLabel = function () { return ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][$scope.strength()]; };
        $scope.mismatch = function () { return !!$scope.confirm && $scope.confirm !== $scope.user.password; };

        $scope.submit = function (form) {
            form.$setSubmitted();
            if (form.$invalid || !$scope.confirm || $scope.mismatch()) { return; }
            $scope.register();
        };

        $scope.register = function () {
            $scope.loading = true;
            $scope.error = '';
            authService.register($scope.user).then(
                function () { $scope.loading = false; $location.path('/login').search({ registered: 1 }); },
                function (err) { $scope.loading = false; $scope.error = (err.data && err.data.message) || 'Registration failed'; }
            );
        };
    }]);