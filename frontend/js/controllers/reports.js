angular.module('app').controller('ReportsCtrl', function ($scope, $http, AuthService, errorText) {
    var role = AuthService.role();
    $scope.canManage = role === 'technician' || role === 'admin';
    $scope.reports = [];
    $scope.statusFilter = '';

    $scope.load = function () {
        $scope.error = null;
        var url = $scope.canManage ? '/api/fault-reports' : '/api/fault-reports/mine';
        var config = ($scope.canManage && $scope.statusFilter)
            ? { params: { status: $scope.statusFilter } }
            : undefined;
        $http.get(url, config)
            .then(function (res) { $scope.reports = res.data; })
            .catch(function (err) { $scope.error = errorText(err); });

        if ($scope.canManage) {
            $http.get('/api/stats').then(function (res) {
                var stats = res.data;
                var maxFaults = 1;
                (stats.faultsPerType || []).forEach(function (row) {
                    if (row.faults > maxFaults) maxFaults = row.faults;
                });
                stats.maxFaults = maxFaults;
                $scope.stats = stats;
            });
        }
    };

    $scope.openCommentModal = function (report, targetStatus) {
        $scope.modalReport = report;
        $scope.modalStatus = targetStatus;
        $scope.modalComment = '';
    };

    $scope.closeCommentModal = function () {
        $scope.modalReport = null;
        $scope.modalStatus = null;
        $scope.modalComment = '';
    };

    $scope.change = function (report, status, comment) {
        $scope.error = null;
        var body = { status: status };
        if (comment) body.comment = comment;
        $http.patch('/api/fault-reports/' + report.id + '/status', body)
            .then(function () {
                $scope.closeCommentModal();
                $scope.load();
            })
            .catch(function (err) { $scope.error = errorText(err); });
    };

    $scope.load();
});
