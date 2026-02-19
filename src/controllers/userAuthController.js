import parsePhoneNumberFromString from "libphonenumber-js";

import {asyncHandler} from "../middlewares/asyncHandler.js";
import {generateActivationCode, generateToken, hashActivationCode} from "../utils/generateHelper.js";
import {globalResponse} from "../middlewares/globalResponse.js";
import {ApiError} from "../utils/apiError.js";
import {ACCOUNT_ROLES, TOKEN_TYPES} from "../utils/enums.js";
import {UserModel} from "../models/userModel.js";
import {TokenPayloadEntity} from "../entities/tokenPayloadEntity.js";

export const register = asyncHandler(async (req, res, next) => {
    const {name, email, password, phone, gender} = req.body;

    const existingUser = await UserModel.findOne({
        $or: [{email}, {phone}]
    });

    if (existingUser) {
        if (existingUser.email === email) {
            return next(new ApiError('email already used', 409));
        }
        if (existingUser.phone === phone) {
            return next(new ApiError('phone is already used', 409));
        }
    }

    const phoneNumber = parsePhoneNumberFromString(phone);
    if (!phoneNumber || !phoneNumber.isValid()) {
        return next(new ApiError('invalid phone number', 400));
    }

    const activateCode = generateActivationCode();

    const user = await UserModel.create({
        name, email, password, phone, gender,
        verificationCode: hashActivationCode(activateCode),
        verificationCodeExpired: Date.now() + 10 * 60 * 1000,
    });

    const emailVerificationToken = await generateToken(new TokenPayloadEntity(
        user['_id'],
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.EMAIL_VERIFICATION,
        user['verificationTokenVersion']
    ));

    globalResponse(req, res, {
        statusCode: 201,
        message: 'user created successfully',
        data: {
            token: emailVerificationToken,
            activateCode,
        },
    });
});

export const verifyAccount = asyncHandler(async (req, res, next) => {
    const user = req.loggedUser;
    const {code} = req.body;

    if (user.verificationCode !== hashActivationCode(code) || user.verificationCodeExpired <= Date.now()) {
        return next(new ApiError('verification code not matched or expired', 400));
    }

    await UserModel.findByIdAndUpdate(req.loggedUser._id, {
        verificationCode: null,
        verificationCodeExpired: null,
        isEmailVerified: true,
        $inc: {verificationTokenVersion: 1},
    });

    const token = await generateToken(new TokenPayloadEntity(
        req.loggedUser._id,
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.BROWSER,
        req.loggedUser.browserTokenVersion
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user verified successfully',
        data: {token},
    });
});

export const login = asyncHandler(async (req, res, next) => {
    const {notificationToken, email, password} = req.body;

    const user = await UserModel.findOne({email});

    if (!user) {
        return next(new ApiError('this user not found', 404));
    }

    const matchedPassword = await user.comparePasswordWithHashedPassword(password);

    if (!matchedPassword) {
        return next(new ApiError('passwords do not match', 401));
    }

    if (notificationToken) {
        user.notificationToken = notificationToken;
        await user.save();
    }

    const token = await generateToken(new TokenPayloadEntity(
        user._id,
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.BROWSER,
        user['browserTokenVersion'],
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user login successfully',
        data: {token}
    });
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
    const {email} = req.body;

    const user = await UserModel.findOne({email});

    if (!user) {
        return next(new ApiError('this user not found', 404));
    }

    if (user['isBlocked']) {
        return next(new ApiError('this user is blocked, contact us', 403));
    }

    const activateCode = generateActivationCode();

    await UserModel.findByIdAndUpdate(user._id, {
        verificationCode: hashActivationCode(activateCode),
        verificationCodeExpired: Date.now() + 10 * 60 * 1000,
    });

    const emailVerificationToken = await generateToken(new TokenPayloadEntity(
        user._id,
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.EMAIL_VERIFICATION,
        user['verificationTokenVersion'],
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'send reset code successfully',
        data: {
            token: emailVerificationToken,
            activateCode,
        },
    });
});

export const resetPassword = asyncHandler(async (req, res, next) => {
    const {newPassword} = req.body;

    const user = await UserModel.findById(req.loggedUser._id);
    user.password = newPassword;
    await user.save();

    const token = await generateToken(new TokenPayloadEntity(
        req.loggedUser._id,
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.BROWSER,
        user['browserTokenVersion'],
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user reset password successfully',
        data: {token},
    });
})

export const resendVerification = asyncHandler(async (req, res, next) => {
    const user = req.loggedUser;

    if (user['isBlocked']) {
        return next(new ApiError('this user is blocked, contact us', 403));
    }

    const activateCode = generateActivationCode();

    await UserModel.findByIdAndUpdate(req.loggedUser._id, {
        verificationCode: hashActivationCode(activateCode),
        verificationCodeExpired: Date.now() + 10 * 60 * 1000
    });

    globalResponse(req, res, {
        statusCode: 200,
        message: 'resend reset code successfully',
        data: {
            activateCode,
        },
    });
});