angular.module('app', ['ngRoute'])
    .config(function ($routeProvider, $httpProvider) {
        $routeProvider
            .when('/login', { templateUrl: 'views/login.html', controller: 'LoginCtrl' })
            .when('/register', { templateUrl: 'views/register.html', controller: 'RegisterCtrl' })
            .when('/profile', {
                templateUrl: 'views/profile.html',
                controller: 'ProfileCtrl',
                roles: ['staff', 'technician', 'admin']
            })
            .when('/devices', {
                templateUrl: 'views/devices.html',
                controller: 'DevicesCtrl',
                roles: ['staff', 'technician', 'admin']
            })
            .when('/inspections', {
                templateUrl: 'views/inspections.html',
                controller: 'InspectionsCtrl',
                roles: ['technician', 'admin']
            })
            .when('/reports', {
                templateUrl: 'views/reports.html',
                controller: 'ReportsCtrl',
                roles: ['staff', 'technician', 'admin']
            })
            .when('/admin', {
                templateUrl: 'views/admin.html',
                controller: 'AdminCtrl',
                roles: ['admin']
            })
            .when('/forbidden', { templateUrl: 'views/errors.html' })
            .otherwise({ redirectTo: '/devices' });
        $httpProvider.interceptors.push('authInterceptor');
    })
    .controller('NavCtrl', function ($scope, $location, AuthService) {
        $scope.auth = AuthService;
        $scope.isTechOrAdmin = function () {
            var r = AuthService.role();
            return r === 'technician' || r === 'admin';
        };
        $scope.logout = function () {
            AuthService.logout();
            $location.path('/login');
        };
    });
