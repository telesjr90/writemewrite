"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAuthHeader = exports.validateForgotPassword = exports.validateResetPassword = exports.validateRefreshToken = exports.validateRegistration = exports.validateLogin = void 0;
exports.extractAuthToken = extractAuthToken;
const validationMiddlewareFactory_1 = require("./validationMiddlewareFactory");
const authValidation_1 = require("../../schemas/validation/authValidation");
exports.validateLogin = validationMiddlewareFactory_1.validationFactory.body(authValidation_1.loginSchema);
exports.validateRegistration = validationMiddlewareFactory_1.validationFactory.body(authValidation_1.registerSchema);
exports.validateRefreshToken = validationMiddlewareFactory_1.validationFactory.body(authValidation_1.refreshTokenSchema);
exports.validateResetPassword = validationMiddlewareFactory_1.validationFactory.body(authValidation_1.resetPasswordSchema);
exports.validateForgotPassword = validationMiddlewareFactory_1.validationFactory.body(authValidation_1.forgotPasswordSchema);
exports.validateAuthHeader = validationMiddlewareFactory_1.validationFactory.headers(authValidation_1.refreshTokenSchema.keys({
    authorization: authValidation_1.refreshTokenSchema.extract('refreshToken')
        .required()
        .messages({
        'any.required': 'Authorization header is required'
    })
}));
// Utility middleware to extract token from Authorization header
function extractAuthToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return next();
    }
    const [type, token] = authHeader.split(' ');
    if (type.toLowerCase() !== 'bearer') {
        return next();
    }
    req.body = {
        ...req.body,
        refreshToken: token
    };
    next();
}
