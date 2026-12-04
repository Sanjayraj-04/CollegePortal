describe('CourseController', function () {
  var $controller, $rootScope, $httpBackend, $location, scope;

  beforeEach(module('collegeApp'));
  beforeEach(inject(function (_$controller_, _$rootScope_, _$httpBackend_, _$location_) {
    $controller = _$controller_;
    $rootScope = _$rootScope_;
    $httpBackend = _$httpBackend_;
    $location = _$location_;
    localStorage.clear();
    $httpBackend.whenGET(/views\/.*\.html/).respond(200, '');
  }));
  afterEach(function () { localStorage.clear(); });

  function login(role) {
    localStorage.setItem('session', JSON.stringify({ token: 't', name: 'U', role: role }));
  }

  function create(role, status, body) {
    login(role);
    $httpBackend.expectGET('/api/courses').respond(status || 200, body || [
      { id: 1, title: 'Math', credits: 4 },
      { id: 2, title: 'Physics', credits: 3 }
    ]);
    scope = $rootScope.$new();
    $controller('CourseController', { $scope: scope });
    $httpBackend.flush();
  }

  it('loads courses on start', function () {
    create('Student');
    expect(scope.courses.length).toBe(2);
    expect(scope.error).toBe('');
  });

  it('shows an error when loading fails', function () {
    create('Student', 500, { message: 'Database error' });
    expect(scope.error).toBe('Failed to load courses');
  });

  it('Teacher sees the edit controls', function () {
    create('Teacher');
    expect(scope.isTeacher).toBe(true);
  });

  it('Student does not see the edit controls', function () {
    create('Student');
    expect(scope.isTeacher).toBe(false);
  });

  it('save() creates a new course and reloads the list', function () {
    create('Teacher');
    scope.form = { title: 'Chem', credits: 3 };
    $httpBackend.expectPOST('/api/courses').respond(201, { id: 3 });
    $httpBackend.expectGET('/api/courses').respond([{ id: 3, title: 'Chem', credits: 3 }]);
    scope.save();
    $httpBackend.flush();
    expect(scope.courses.length).toBe(1);
    expect(scope.form).toEqual({});
  });

  it('remove() deletes a course and reloads the list', function () {
    create('Teacher');
    $httpBackend.expectDELETE('/api/courses/1').respond(204);
    $httpBackend.expectGET('/api/courses').respond([{ id: 2, title: 'Physics', credits: 3 }]);
    scope.remove(1);
    $httpBackend.flush();
    expect(scope.courses.length).toBe(1);
  });

  it('redirects to /login when not logged in', function () {
    scope = $rootScope.$new();
    $controller('CourseController', { $scope: scope });
    expect($location.path()).toBe('/login');
  });
});