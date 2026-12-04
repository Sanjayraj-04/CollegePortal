angular.module('collegeApp').controller('CourseController',
    ['$scope', '$location', '$timeout', '$filter', 'courseService', 'authService',
        function ($scope, $location, $timeout, $filter, courseService, authService) {
            if (!authService.isLoggedIn()) { $location.path('/login'); return; }

            $scope.courses = [];
            $scope.error = '';
            $scope.toast = null;
            $scope.loading = false;
            $scope.form = {};
            $scope.showForm = false;
            $scope.selected = null;
            $scope.toDelete = null;
            $scope.search = '';
            $scope.sortBy = 'title';
            $scope.viewMode = 'grid';
            $scope.creditFilter = 'all';
            $scope.skeletons = [1, 2, 3, 4, 5, 6];
            $scope.today = new Date();
            $scope.isTeacher = authService.isTeacher();
            $scope.creditFilters = [
                { key: 'all', label: 'All' }, { key: 'low', label: '1-2 credits' },
                { key: 'mid', label: '3-4 credits' }, { key: 'high', label: '5+ credits' }
            ];

            var toastTimer;
            function notify(text, type) {
                $scope.toast = { text: text, type: type || 'success' };
                if (toastTimer) { $timeout.cancel(toastTimer); }
                toastTimer = $timeout(function () { $scope.toast = null; }, 2600);
            }

            function load() {
                $scope.loading = true;
                courseService.getAll().then(
                    function (res) { $scope.courses = res.data; $scope.error = ''; $scope.loading = false; },
                    function () { $scope.error = 'Failed to load courses'; $scope.loading = false; }
                );
            }
            $scope.reload = load;

            /* ---- display helpers ---- */
            $scope.firstName = function () {
                var s = authService.getSession();
                return s && s.name ? s.name.split(' ')[0] : '';
            };
            $scope.greeting = function () {
                var h = new Date().getHours();
                return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
            };
            $scope.totalCredits = function () {
                return $scope.courses.reduce(function (sum, c) { return sum + (c.credits || 0); }, 0);
            };
            $scope.avgCredits = function () {
                return $scope.courses.length ? $scope.totalCredits() / $scope.courses.length : 0;
            };
            $scope.maxCourse = function () {
                var m = null;
                $scope.courses.forEach(function (c) { if (!m || c.credits > m.credits) { m = c; } });
                return m;
            };
            $scope.colorClass = function (c) { return 'g' + ((c.id || 0) % 6); };

            /* ---- filtering ---- */
            $scope.creditMatch = function (c) {
                var f = $scope.creditFilter;
                if (f === 'low') { return c.credits <= 2; }
                if (f === 'mid') { return c.credits >= 3 && c.credits <= 4; }
                if (f === 'high') { return c.credits >= 5; }
                return true;
            };
            $scope.visible = function () {
                var list = $filter('filter')($scope.courses, $scope.search);
                list = $filter('filter')(list, $scope.creditMatch);
                return $filter('orderBy')(list, $scope.sortBy);
            };
            $scope.setFilter = function (key) { $scope.creditFilter = key; };
            $scope.clearFilters = function () { $scope.search = ''; $scope.creditFilter = 'all'; };

            /* ---- details / form ---- */
            $scope.open = function (c) { $scope.selected = c; };
            $scope.closeDetails = function () { $scope.selected = null; };
            $scope.openAdd = function () { $scope.form = { credits: 3 }; $scope.showForm = true; };
            $scope.edit = function (c) { $scope.selected = null; $scope.form = angular.copy(c); $scope.showForm = true; };
            $scope.reset = function () { $scope.form = {}; $scope.showForm = false; };

            $scope.save = function () {
                var isEdit = !!$scope.form.id;
                var call = isEdit ? courseService.update($scope.form) : courseService.create($scope.form);
                call.then(function () {
                    $scope.reset();
                    notify(isEdit ? 'Course updated' : 'Course added');
                    load();
                }, function () { notify('Save failed', 'danger'); });
            };

            /* ---- delete ---- */
            $scope.askDelete = function (c) { $scope.selected = null; $scope.toDelete = c; };
            $scope.cancelDelete = function () { $scope.toDelete = null; };
            $scope.confirmDelete = function () { if ($scope.toDelete) { $scope.remove($scope.toDelete.id); } };
            $scope.remove = function (id) {
                courseService.remove(id).then(function () {
                    $scope.toDelete = null;
                    notify('Course deleted');
                    load();
                }, function () { $scope.toDelete = null; notify('Delete failed', 'danger'); });
            };

            /* ---- export ---- */
            $scope.exportCsv = function () {
                var rows = [['Title', 'Description', 'Credits']].concat($scope.courses.map(function (c) {
                    return [c.title, c.description, c.credits];
                }));
                var csv = rows.map(function (r) {
                    return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
                }).join('\n');
                var a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
                a.download = 'courses.csv';
                document.body.appendChild(a); a.click(); document.body.removeChild(a);
            };

            /* ---- Esc closes panels ---- */
            function onKey(e) {
                if (e.key === 'Escape') {
                    $scope.$apply(function () {
                        $scope.selected = null; $scope.toDelete = null;
                        if ($scope.showForm) { $scope.reset(); }
                    });
                }
            }
            angular.element(document).on('keydown', onKey);
            $scope.$on('$destroy', function () { angular.element(document).off('keydown', onKey); });

            load();
        }]);