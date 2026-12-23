angular.module('app').controller('InspectionsCtrl', function ($scope, $http, errorText) {
    $scope.due = [];
    $scope.draft = {};

    function today() {
        return new Date().toISOString().slice(0, 10);
    }

    $scope.load = function () {
        $scope.error = null;
        $http.get('/api/devices/inspections/due')
            .then(function (res) { $scope.due = res.data; })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.openInspect = function (device) {
        $scope.selected = device;
        $scope.draft = {
            kind: 'inspection',
            performedOn: new Date(),
            description: '',
            parts: '',
            hours: 0.5
        };
    };

    $scope.closeInspect = function () {
        $scope.selected = null;
    };

    $scope.submitInspection = function (form) {
        if (form.$invalid || !$scope.selected) return;
        $scope.error = null;
        var payload = {
            kind: 'inspection',
            performedOn: $scope.draft.performedOn instanceof Date
                ? $scope.draft.performedOn.toISOString().slice(0, 10)
                : ($scope.draft.performedOn || today()),
            description: $scope.draft.description,
            hours: Number($scope.draft.hours) || 0
        };
        if ($scope.draft.parts) payload.parts = $scope.draft.parts;
        $http.post('/api/devices/' + $scope.selected.id + '/work-records', payload)
            .then(function () {
                $scope.selected = null;
                $scope.message = 'Inspection recorded.';
                $scope.load();
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.load();
});
