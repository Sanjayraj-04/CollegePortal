describe('authService', function () {
  var authService, $httpBackend;

  beforeEach(module('collegeApp'));
  beforeEach(inject(function (_authService_, _$httpBackend_) {
    authService = _authService_;
    $httpBackend = _$httpBackend_;
    localStorage.clear();
    $httpBackend.whenGET(/views\/.*\.html/).respond(200, '');
  }));
  afterEach(function () { localStorage.clear(); });

  it('stores the session after a successful login', function () {
    $httpBackend.expectPOST('/api/auth/login')
      .respond({ token: 'abc', name: 'Ann', role: 'Teacher' });
    authService.login({ email: 'ann@test.com', password: 'Pass@123' });
    $httpBackend.flush();
    expect(authService.isLoggedIn()).toBe(true);
    expect(authService.getSession().token).toBe('abc');
  });

  it('does not store a session when login fails', function () {
    $httpBackend.expectPOST('/api/auth/login').respond(401, { message: 'Invalid' });
    authService.login({ email: 'x@test.com', password: 'bad' }).catch(function () {});
    $httpBackend.flush();
    expect(authService.isLoggedIn()).toBe(false);
  });

  it('isTeacher is true for a Teacher', function () {
    authService.setSession({ token: 't', name: 'Ann', role: 'Teacher' });
    expect(authService.isTeacher()).toBe(true);
  });

  it('isTeacher is false for a Student', function () {
    authService.setSession({ token: 't', name: 'Sam', role: 'Student' });
    expect(authService.isTeacher()).toBe(false);
  });

  it('logout clears the session', function () {
    authService.setSession({ token: 't', name: 'Sam', role: 'Student' });
    authService.logout();
    expect(authService.isLoggedIn()).toBe(false);
  });

  it('register posts to /api/auth/register', function () {
    $httpBackend.expectPOST('/api/auth/register').respond(200, { message: 'ok' });
    var done = false;
    authService.register({ name: 'Sam' }).then(function () { done = true; });
    $httpBackend.flush();
    expect(done).toBe(true);
  });
});