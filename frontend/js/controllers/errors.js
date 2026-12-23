angular.module('app').factory('errorText', function () {
    return function (err) {
        var apiMessage = err.data && err.data.error && err.data.error.message;
        switch (err.status) {
            case 400: return apiMessage || 'Please check the form';
            case 403: return 'You are not allowed to do that';
            case 404: return 'That item no longer exists';
            case 409: return apiMessage;               // explains the conflict
            case -1: return 'Cannot reach the server';
            default: return 'Something went wrong. Try again.';
        }
    };
});