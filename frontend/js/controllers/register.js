angular.module('app').controller('RegisterCtrl', function ($scope, $http, $location, errorText) {
    $scope.showPassword = false;
    $scope.submit = function (form) {
        if (form.$invalid) return;
        $scope.busy = true;
        $scope.error = null;
        $http.post('/api/auth/register', {
            name: $scope.name,
            email: $scope.email,
            password: $scope.password
        })
            .then(function () { $location.path('/login'); })
            .catch(function (err) { $scope.error = errorText(err); })
            .finally(function () { $scope.busy = false; });
    };
});
