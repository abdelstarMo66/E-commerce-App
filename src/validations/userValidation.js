import {body, param} from 'express-validator';
import {ApiError} from "../utils/apiError.js";

export const userValidation = [
    param("userId")
        .isMongoId()
        .withMessage("invalid user id")
];

export const updateUserValidation = [
    body('name')
        .optional()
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
        .optional()
        .isIn(['male', 'female'])
        .withMessage('gender must be either male or female'),
];

export const changePasswordValidation = [
    body('password')
        .notEmpty()
        .withMessage('password must not be empty'),

    body('newPassword')
        .notEmpty()
        .withMessage('new password must not be empty')
        .bail()
        .isLength({min: 8})
        .withMessage('new password too short, please enter password at least 8 characters')
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/, 'i')
        .withMessage('new password must be have 8 or more characters, Upper & lower case letters, numbers, and at least one symbol like \'!@#$%^&*\'')
        .bail()
        .custom((newPassword, {req}) => {
            const {confirmNewPassword} = req.body;

            if (newPassword !== confirmNewPassword) {
                return Promise.reject(new ApiError('new password confirmation incorrect', 400));
            }
            return true;
        }),

    body('confirmNewPassword')
        .notEmpty()
        .withMessage('new password confirmation required'),
];

export const addressValidation = [
    param("addressId")
        .isMongoId()
        .withMessage("invalid address id")
];

export const addAddressValidation = [
    body('label')
        .notEmpty()
        .withMessage('label is required')
        .isString()
        .withMessage('label must be a string')
        .isLength({min: 1, max: 50})
        .withMessage('label must be between 1 and 50 characters')
        .trim(),

    body('fullName')
        .notEmpty()
        .withMessage('full name is required')
        .isString()
        .withMessage('full name must be a string')
        .isLength({min: 2, max: 100})
        .withMessage('full name must be between 2 and 100 characters')
        .trim(),

    body('phone')
        .notEmpty()
        .withMessage('phone is required')
        .isString()
        .withMessage('phone must be a string')
        .trim(),

    body('country')
        .notEmpty()
        .withMessage('country is required')
        .isString()
        .withMessage('country must be a string')
        .isLength({min: 2, max: 50})
        .withMessage('country must be between 2 and 50 characters')
        .trim(),

    body('state')
        .notEmpty()
        .withMessage('state is required')
        .isString()
        .withMessage('state must be a string')
        .isLength({min: 2, max: 50})
        .withMessage('state must be between 2 and 50 characters')
        .trim(),

    body('city')
        .notEmpty()
        .withMessage('city is required')
        .isString()
        .withMessage('city must be a string')
        .isLength({min: 2, max: 50})
        .withMessage('city must be between 2 and 50 characters')
        .trim(),

    body('street')
        .notEmpty()
        .withMessage('street is required')
        .isString()
        .withMessage('street must be a string')
        .isLength({min: 5, max: 100})
        .withMessage('street must be between 5 and 100 characters')
        .trim(),

    body('building')
        .optional()
        .isString()
        .withMessage('building must be a string')
        .trim(),

    body('apartment')
        .optional()
        .isString()
        .withMessage('apartment must be a string')
        .trim(),

    body('postalCode')
        .notEmpty()
        .withMessage('postal code is required')
        .isString()
        .withMessage('postal code must be a string')
        .isLength({min: 3, max: 20})
        .withMessage('postal code must be between 3 and 20 characters')
        .trim(),

    body('latitude')
        .optional()
        .isFloat({min: -90, max: 90})
        .withMessage('latitude must be a valid coordinate between -90 and 90'),

    body('longitude')
        .optional()
        .isFloat({min: -180, max: 180})
        .withMessage('longitude must be a valid coordinate between -180 and 180'),
];