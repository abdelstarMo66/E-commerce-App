import {body,} from 'express-validator';
import {parsePhoneNumberFromString} from 'libphonenumber-js';

import {UserModel} from "../models/userModel.js";
import {ApiError} from "../utils/apiError.js";
import crypto from "crypto";
import {hashActivationCode} from "../utils/generateHelper.js";

export const registerValidation = [
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .bail()
        .isEmail()
        .withMessage('invalid email')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('password must not be empty')
        .bail()
        .isLength({min: 8})
        .withMessage('password too short, please enter password at least 8 characters')
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/, 'i')
        .withMessage('password must be have 8 or more characters, Upper & lower case letters, numbers, and at least one symbol like \'!@#$%^&*\'')
        .bail()
        .custom((password, {req}) => {
            const {confirmPassword} = req.body;

            if (password !== confirmPassword) {
                return Promise.reject(new ApiError('password confirmation incorrect', 400));
            }
            return true;
        }),

    body('confirmPassword')
        .notEmpty()
        .withMessage('password confirmation required'),

    body('name')
        .notEmpty()
        .withMessage('name is required')
        .bail()
        .isString()
        .withMessage('name must be a string')
        .isLength({min: 2, max: 80})
        .withMessage('name must be between 2 and 80 characters')
        .trim(),

    body('phone')
        .optional()
        .isString()
        .withMessage('phone must be a string')
        .trim(),

    body('gender')
        .notEmpty()
        .withMessage('gender is required')
        .bail()
        .isIn(['male', 'female'])
        .withMessage('gender must be either male or female'),
];

export const verifyAccountValidation = [
    body('code')
        .notEmpty()
        .withMessage('verification code is required')
        .isLength({min: 4, max: 4})
        .withMessage('verification code must be 4 characters')
        .custom(async (val, {req}) => {
            if (val.length !== 4) {
                return Promise.reject(new ApiError(`activate code must be 4 characters long`, 400));
            }

            return true;
        }),
];

export const loginValidation = [
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .bail()
        .isEmail()
        .withMessage('invalid email')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('password must not be empty'),
];

export const forgotPasswordValidation = [
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .bail()
        .isEmail()
        .withMessage('invalid email')
        .normalizeEmail(),
];

export const resetPasswordValidation = [
    body('newPassword')
        .notEmpty()
        .withMessage('password must not be empty')
        .bail()
        .isLength({min: 8})
        .withMessage('password too short, please enter password at least 8 characters')
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/, 'i')
        .withMessage('password must be have 8 or more characters, Upper & lower case letters, numbers, and at least one symbol like \'!@#$%^&*\'')
        .bail()
        .custom((password, {req}) => {
            const {confirmNewPassword} = req.body;

            if (password !== confirmNewPassword) {
                return Promise.reject(new ApiError('password confirmation incorrect', 400));
            }
            return true;
        }),

    body('confirmNewPassword')
        .notEmpty()
        .withMessage('password confirmation required'),
];