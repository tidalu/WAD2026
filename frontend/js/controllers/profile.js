angular.module('app').controller('ProfileCtrl', function ($scope, $http, AuthService, errorText) {
    $scope.profile = {};
    $scope.pw = {};

    $http.get('/api/me').then(function (res) {
        $scope.profile = { name: res.data.name, email: res.data.email };
    });

    $scope.saveProfile = function (form) {
        if (form.$invalid) return;
        $scope.profileError = null;
        $scope.profileMsg = null;
        $http.put('/api/me', $scope.profile)
            .then(function (res) {
                AuthService.setUser(res.data);
                $scope.profileMsg = 'Profile updated.';
            })
            .catch(function (err) { $scope.profileError = errorText(err); });
    };

    $scope.changePassword = function (form) {
        if (form.$invalid) return;
        $scope.pwError = null;
        $scope.pwMsg = null;
        $http.put('/api/me/password', $scope.pw)
            .then(function () {
                $scope.pw = {};
                form.$setPristine();
                form.$setUntouched();
                $scope.pwMsg = 'Password changed.';
            })
            .catch(function (err) { $scope.pwError = errorText(err); });
    };
});
