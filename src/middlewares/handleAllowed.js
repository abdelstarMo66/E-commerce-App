import {asyncHandler} from "./asyncHandler.js";
import {UserModel} from "../models/userModel.js";
import {AdminModel} from "../models/adminModel.js";
import {ADMIN_ROLES} from "../utils/enums.js";
import {ApiError} from "../utils/apiError.js";

export const allowUser = asyncHandler(async (req, res, next) => {
    const userId = req.loggedUser._id;
    const user = await UserModel.findById(userId);

    if (!user) {
        req.allowedErrors = true;
    } else {
        req.allowedSuccess = true;
    }

    next()
});

export const allowWorkerAdmin = asyncHandler(async (req, res, next) => {
    const adminId = req.loggedUser._id;
    const admin = await AdminModel.findById(adminId);

    if (admin && admin['adminRole'] === ADMIN_ROLES.WORKER) {
        req.allowedSuccess = true;
    } else {
        req.allowedErrors = true;
    }

    next();
});

export const allowManagerAdmin = asyncHandler(async (req, res, next) => {
    const adminId = req.loggedUser._id;
    const admin = await AdminModel.findById(adminId);

    if (admin && admin['adminRole'] === ADMIN_ROLES.MANAGER) {
        req.allowedSuccess = true;
    } else {
        req.allowedErrors = true;
    }

    next();
});

export const permissionValidate = (req, res, next) => {
    if (req.allowedSuccess) {
        next();
    } else if (req.allowedErrors) {
        return next(new ApiError("You are not allowed access this route", 403));
    } else {
        next();
    }
}