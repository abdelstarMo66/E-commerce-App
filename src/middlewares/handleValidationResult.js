import {validationResult} from 'express-validator';
import {ApiError} from "../utils/apiError.js";

export const handleValidationResult = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return next(new ApiError(errors.array()[0].msg, 400));
    }

    next();
}