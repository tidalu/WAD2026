angular.module('app').controller('AdminCtrl', function ($scope, $http, AuthService, errorText) {
    $scope.currentUserId = AuthService.user() && AuthService.user().id;
    $scope.newType = {};
    $scope.newLocation = {};

    $scope.load = function () {
        $scope.error = null;
        $http.get('/api/device-types').then(function (r) { $scope.types = r.data; });
        $http.get('/api/locations').then(function (r) { $scope.locations = r.data; });
        $http.get('/api/users').then(function (r) { $scope.users = r.data; });
    };

    $scope.saveType = function (form) {
        if (form.$invalid) return;
        $scope.error = null;
        var req = $scope.editingTypeId
            ? $http.put('/api/device-types/' + $scope.editingTypeId, $scope.newType)
            : $http.post('/api/device-types', $scope.newType);
        req.then(function () {
            $scope.newType = {};
            $scope.editingTypeId = null;
            form.$setPristine();
            $scope.load();
        }).catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.editType = function (t) {
        $scope.editingTypeId = t.id;
        $scope.newType = { name: t.name, inspectionIntervalDays: t.inspection_interval_days };
    };

    $scope.deleteType = function (t) {
        $scope.error = null;
        $http.delete('/api/device-types/' + t.id)
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.saveLocation = function (form) {
        if (form.$invalid) return;
        $scope.error = null;
        var req = $scope.editingLocationId
            ? $http.put('/api/locations/' + $scope.editingLocationId, $scope.newLocation)
            : $http.post('/api/locations', $scope.newLocation);
        req.then(function () {
            $scope.newLocation = {};
            $scope.editingLocationId = null;
            form.$setPristine();
            $scope.load();
        }).catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.editLocation = function (l) {
        $scope.editingLocationId = l.id;
        $scope.newLocation = { name: l.name };
    };

    $scope.deleteLocation = function (l) {
        $scope.error = null;
        $http.delete('/api/locations/' + l.id)
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.changeRole = function (u, role) {
        $scope.error = null;
        $http.patch('/api/users/' + u.id + '/role', { role: role })
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); $scope.load(); });
    };

    $scope.toggleActive = function (u) {
        $scope.error = null;
        $http.patch('/api/users/' + u.id + '/active', { active: !u.is_active })
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.load();
});
