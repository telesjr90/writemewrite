"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuth = exports.AuthProvider = void 0;
const react_1 = __importStar(require("react"));
const userApi_1 = require("../api/userApi");
const config_1 = require("../logging/config");
const AuthContext = (0, react_1.createContext)(undefined);
const AuthProvider = ({ children }) => {
    const [user, setUser] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        checkAuth();
    }, []);
    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                const user = await userApi_1.UserApi.getCurrentUser();
                setUser(user);
            }
        }
        catch (error) {
            config_1.logger.error('Auth check failed', { error });
            localStorage.removeItem('authToken');
        }
        finally {
            setLoading(false);
        }
    };
    const login = async (email, password) => {
        try {
            setError(null);
            const { user } = await userApi_1.UserApi.login({ email, password });
            setUser(user);
        }
        catch (error) {
            setError('Login failed. Please check your credentials.');
            throw error;
        }
    };
    const register = async (data) => {
        try {
            setError(null);
            const user = await userApi_1.UserApi.register(data);
            setUser(user);
        }
        catch (error) {
            setError('Registration failed. Please try again.');
            throw error;
        }
    };
    const logout = async () => {
        try {
            await userApi_1.UserApi.logout();
            setUser(null);
            localStorage.removeItem('authToken');
        }
        catch (error) {
            config_1.logger.error('Logout failed', { error });
        }
    };
    const updateProfile = async (data) => {
        try {
            setError(null);
            const updatedUser = await userApi_1.UserApi.updateProfile(data);
            setUser(updatedUser);
        }
        catch (error) {
            setError('Profile update failed. Please try again.');
            throw error;
        }
    };
    return (<AuthContext.Provider value={{
            user,
            loading,
            error,
            login,
            register,
            logout,
            updateProfile
        }}>
            {children}
        </AuthContext.Provider>);
};
exports.AuthProvider = AuthProvider;
const useAuth = () => {
    const context = (0, react_1.useContext)(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
exports.useAuth = useAuth;
