angular.module('app').controller('DevicesCtrl', function ($scope, $http, AuthService, errorText) {
    var role = AuthService.role();
    $scope.canManage = role === 'technician' || role === 'admin';
    $scope.filters = { page: 1, pageSize: 10, sort: 'name', dir: 'asc' };
    $scope.deviceForm = {};
    $scope.reportDraft = {};
    $scope.workDraft = {};

    function formatDate(val) {
        if (val instanceof Date && !isNaN(val.getTime())) {
            return val.toISOString().slice(0, 10);
        }
        return val;
    }

    $scope.load = function () {
        $scope.error = null;
        $http.get('/api/devices', { params: $scope.filters })
            .then(function (res) {
                $scope.result = res.data;
                $scope.pages = Math.max(1, Math.ceil(res.data.total / res.data.pageSize));
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $http.get('/api/device-types').then(function (res) { $scope.types = res.data; });
    $http.get('/api/locations').then(function (res) { $scope.locations = res.data; });

    $scope.openCreate = function () {
        $scope.editingDeviceId = null;
        $scope.deviceForm = {};
        $scope.showDeviceForm = true;
    };

    $scope.closeDeviceForm = function () {
        $scope.showDeviceForm = false;
        $scope.editingDeviceId = null;
    };

    $scope.openEdit = function (d) {
        $scope.editingDeviceId = d.id;
        $scope.deviceForm = {
            name: d.name,
            serialNumber: d.serial_number,
            deviceTypeId: d.device_type_id,
            locationId: d.location_id,
            purchaseDate: new Date(d.purchase_date + 'T00:00:00')
        };
        $scope.showDeviceForm = true;
    };

    $scope.saveDevice = function (form) {
        if (form.$invalid) return;
        $scope.busy = true;
        $scope.error = null;
        var payload = angular.copy($scope.deviceForm);
        payload.purchaseDate = formatDate(payload.purchaseDate);
        var req = $scope.editingDeviceId
            ? $http.put('/api/devices/' + $scope.editingDeviceId, payload)
            : $http.post('/api/devices', payload);
        req.then(function () {
            $scope.deviceForm = {};
            $scope.editingDeviceId = null;
            form.$setPristine();
            form.$setUntouched();
            $scope.showDeviceForm = false;
            $scope.load();
        })
            .catch(function (err) { $scope.error = errorText(err); })
            .finally(function () { $scope.busy = false; });
    };

    $scope.withdraw = function (device) {
        $scope.error = null;
        $http.post('/api/devices/' + device.id + '/withdraw')
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.remove = function (device) {
        $scope.error = null;
        $http.delete('/api/devices/' + device.id)
            .then($scope.load)
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.openReport = function (device) {
        $scope.reportingDevice = device;
        $scope.reportDraft = { deviceId: device.id, urgency: 'medium', description: '' };
    };

    $scope.closeReport = function () {
        $scope.reportingDevice = null;
    };

    $scope.submitReport = function () {
        $scope.error = null;
        $http.post('/api/fault-reports', $scope.reportDraft)
            .then(function () {
                $scope.reportingDevice = null;
                $scope.message = 'Fault report submitted.';
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.openWork = function (device) {
        $scope.workDevice = device;
        $scope.workDraft = {
            kind: 'repair',
            performedOn: new Date(),
            description: '',
            parts: '',
            hours: 1
        };
    };

    $scope.closeWork = function () {
        $scope.workDevice = null;
    };

    $scope.submitWork = function () {
        $scope.error = null;
        var payload = {
            kind: $scope.workDraft.kind,
            performedOn: formatDate($scope.workDraft.performedOn),
            description: $scope.workDraft.description,
            hours: Number($scope.workDraft.hours) || 0
        };
        if ($scope.workDraft.parts) payload.parts = $scope.workDraft.parts;
        $http.post('/api/devices/' + $scope.workDevice.id + '/work-records', payload)
            .then(function () {
                $scope.workDevice = null;
                $scope.message = 'Work record saved.';
                $scope.load();
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.closeHistory = function () {
        $scope.historyDevice = null;
        $scope.history = null;
    };

    $scope.toggleHistory = function (device) {
        if ($scope.historyDevice && $scope.historyDevice.id === device.id) {
            $scope.closeHistory();
            return;
        }
        $http.get('/api/devices/' + device.id + '/history')
            .then(function (res) {
                $scope.historyDevice = device;
                $scope.history = res.data;
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.load();
});
