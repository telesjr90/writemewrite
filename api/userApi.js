"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserApi = void 0;
const client_1 = require("./client");
class UserApi {
    static async login(credentials) {
        const response = await client_1.apiClient.post('/auth/login', credentials);
        // Store token
        localStorage.setItem('authToken', response.token);
        return response;
    }
    static async register(data) {
        return await client_1.apiClient.post('/auth/register', data);
    }
    static async getCurrentUser() {
        return await client_1.apiClient.get('/auth/me');
    }
    static async updateProfile(data) {
        return await client_1.apiClient.put('/auth/profile', data);
    }
    static async logout() {
        await client_1.apiClient.post('/auth/logout');
        localStorage.removeItem('authToken');
    }
    static async requestPasswordReset(email) {
        await client_1.apiClient.post('/auth/password-reset', { email });
    }
    static async resetPassword(token, password) {
        await client_1.apiClient.post('/auth/password-reset/confirm', {
            token,
            password
        });
    }
}
exports.UserApi = UserApi;
