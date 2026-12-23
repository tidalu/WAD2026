// js/controllers/login.js
angular.module('app').controller('LoginCtrl', function ($scope, $location, AuthService) {
    $scope.showPassword = false;
    $scope.submit = function (form) {
        if (form.$invalid) return;
        $scope.busy = true;
        $scope.error = null;
        AuthService.login($scope.email, $scope.password)
            .then(function () { $location.path('/devices'); })
            .catch(function (err) {
                $scope.error = (err.data && err.data.error && err.data.error.message) || 'Login failed';
            })
            .finally(function () { $scope.busy = false; });
    };
});

angular.module('app').run(function ($rootScope, $location, AuthService) {
    $rootScope.$on('$routeChangeStart', function (event, next) {
        var roles = next.$$route && next.$$route.roles;
        if (!roles) return; // public route
        if (!AuthService.isLoggedIn()) {
            $location.path('/login');
            return;
        }
        if (roles.indexOf(AuthService.role()) === -1) {
            $location.path('/forbidden');
        }
    });
});

