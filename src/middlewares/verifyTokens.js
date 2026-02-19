import {asyncHandler} from "./asyncHandler.js";
import {ApiError} from "../utils/apiError.js";
import {ACCOUNT_ROLES, TOKEN_TYPES} from "../utils/enums.js";
import jwt from "jsonwebtoken";
import {UserModel} from "../models/userModel.js";
import {AdminModel} from "../models/adminModel.js";
import {Variables} from "../../config/variables.js";

export const verifyBrowserToken = asyncHandler(async (req, res, next) => {
    let token;
    if (req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new ApiError('please login first to access this route', 401));
    }

    let decoded;

    try {
        decoded = jwt.verify(token, Variables.JWT_SECRET_KEY);
    } catch (e) {
        return next(new ApiError('this token already changed', 401));
    }

    if (decoded.tokenType === TOKEN_TYPES.BROWSER) {
        if (decoded.role === ACCOUNT_ROLES.ADMIN) {
            const currentUser = await AdminModel.findById(decoded.id);

            if (!currentUser) {
                return next(new ApiError('no admin found', 401));
            }

            if (decoded.version !== currentUser['browserTokenVersion']) {
                return next(new ApiError('token is invalid', 401));
            }

            if (currentUser['isBlocked']) {
                return next(new ApiError('you are blocked', 403));
            }

            req.loggedUser = currentUser;
            next();
        } else {
            const currentUser = await UserModel.findById(decoded.id);

            console.log(currentUser);
            if (!currentUser) {
                return next(new ApiError('no user found', 404));
            }

            if (decoded.version !== currentUser.browserTokenVersion) {
                return next(new ApiError('token is invalid', 401));
            }

            if (!currentUser.isEmailVerified) {
                return next(new ApiError('this account not active yet', 400));
            }

            if (currentUser.isBlocked) {
                return next(new ApiError('you are blocked', 403));
            }

            if (currentUser.passwordChangedAt) {
                const passwordChangedTimeStamp = parseInt(
                    currentUser.passwordChangedAt.getTime() / 1000,
                    10
                );

                // password changed after token created
                if (passwordChangedTimeStamp > decoded.iat) {
                    return next(new ApiError('password change yet, please login again', 401));
                }
            }

            req.loggedUser = currentUser;
            next();
        }
    } else {
        return next(new ApiError('invalid token', 400));
    }
});

export const verifyEmailVerificationToken = asyncHandler(async (req, res, next) => {
    let token;
    if (req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new ApiError('please login first to access this route', 401));
    }

    let decoded;

    try {
        decoded = jwt.verify(token, Variables.JWT_SECRET_KEY);
    } catch (e) {
        return next(new ApiError('this token already changed', 401));
    }

    if (decoded.tokenType === TOKEN_TYPES.EMAIL_VERIFICATION) {
        const currentUser = await UserModel.findById(decoded.id);

        if (!currentUser) {
            return next(new ApiError('no user found', 404));
        }

        if (decoded.version !== currentUser.verificationTokenVersion) {
            return next(new ApiError('token is invalid or expired', 401));
        }

        req.loggedUser = currentUser;

        next();
    } else {
        return next(new ApiError('invalid token', 400));
    }
});