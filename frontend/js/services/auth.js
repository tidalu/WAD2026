angular.module('app')
    .factory('authInterceptor', function ($q, $window, $location) {
        return {
            request: function (config) {
                var token = $window.localStorage.getItem('token');
                if (token) config.headers.Authorization = 'Bearer ' + token;
                return config;
            },
            responseError: function (response) {
                if (response.status === 401 && $location.path() !== '/login') {
                    $window.localStorage.removeItem('token');
                    $location.path('/login');
                }
                return $q.reject(response);
            }
        };
    })
    .service('AuthService', function ($http, $window) {
        var user = JSON.parse($window.localStorage.getItem('user') || 'null');
        this.login = function (email, password) {
            return $http.post('/api/auth/login', { email: email, password: password })
                .then(function (res) {
                    $window.localStorage.setItem('token', res.data.token);
                    $window.localStorage.setItem('user', JSON.stringify(res.data.user));
                    user = res.data.user;
                });
        };
        this.logout = function () {
            $window.localStorage.clear(); user = null;
        };
        this.isLoggedIn = function () { return !!user; };
        this.role = function () { return user && user.role; };
        this.user = function () { return user; };
        this.setUser = function (u) {
            user = u;
            $window.localStorage.setItem('user', JSON.stringify(u));
        };
    });