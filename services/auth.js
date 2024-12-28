"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuth = exports.AuthProvider = void 0;
const react_1 = require("react");
const jwt_decode_1 = require("jwt-decode");
const AuthContext = (0, react_1.createContext)(null);
const AuthProvider = ({ children }) => {
    const [state, setState] = (0, react_1.useState)({
        token: localStorage.getItem('auth_token'),
        user: null,
        loading: true,
        error: null
    });
    (0, react_1.useEffect)(() => {
        if (state.token) {
            try {
                const decoded = (0, jwt_decode_1.jwtDecode)(state.token);
                if (Date.now() >= decoded.exp * 1000) {
                    handleLogout();
                }
                else {
                    setState(prev => ({ ...prev, user: decoded }));
                }
            }
            catch (error) {
                handleLogout();
            }
        }
        setState(prev => ({ ...prev, loading: false }));
    }, [state.token]);
    const handleLogin = async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (!response.ok)
                throw new Error('Login failed');
            const { token } = await response.json();
            localStorage.setItem('auth_token', token);
            setState(prev => ({ ...prev, token, error: null }));
        }
        catch (error) {
            setState(prev => ({ ...prev, error: error }));
            throw error;
        }
    };
    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        setState({ token: null, user: null, loading: false, error: null });
    };
    const handleRefreshToken = async () => {
        try {
            const response = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${state.token}`
                }
            });
            if (!response.ok)
                throw new Error('Token refresh failed');
            const { token } = await response.json();
            localStorage.setItem('auth_token', token);
            setState(prev => ({ ...prev, token, error: null }));
        }
        catch (error) {
            handleLogout();
            throw error;
        }
    };
    return value = {};
    {
    }
};
exports.AuthProvider = AuthProvider;
state,
    login;
handleLogin,
    logout;
handleLogout,
    refreshToken;
handleRefreshToken;
 >
    { children }
    < /AuthContext.Provider>;
;
;
const useAuth = () => {
    const context = (0, react_1.useContext)(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
exports.useAuth = useAuth;
