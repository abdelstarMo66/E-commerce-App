import {asyncHandler} from "../middlewares/asyncHandler.js";
import {AdminModel} from "../models/adminModel.js";
import {ApiFeatures} from "../utils/apiFeatures.js";
import {globalResponse} from "../middlewares/globalResponse.js";
import {adminDTO, allAdminDTO} from "../dto/adminDTO.js";
import {ApiError} from "../utils/apiError.js";
import {generateToken} from "../utils/generateHelper.js";
import {TokenPayloadEntity} from "../entities/tokenPayloadEntity.js";
import {ACCOUNT_ROLES, TOKEN_TYPES} from "../utils/enums.js";

export const loginAdmin = asyncHandler(async (req, res, next) => {
    const {notificationToken, userName, password} = req.body;

    const admin = await AdminModel.findOne({userName});

    if (!admin) {
        return next(new ApiError('this admin not found', 404));
    }

    const matchedPassword = await admin.comparePasswordWithHashedPassword(password);

    if (!matchedPassword) {
        return next(new ApiError('passwords do not match', 401));
    }

    if (notificationToken) {
        admin.notificationToken = notificationToken;
        await admin.save();
    }

    const token = await generateToken(new TokenPayloadEntity(
        admin['_id'],
        ACCOUNT_ROLES.ADMIN,
        TOKEN_TYPES.BROWSER,
        admin.browserTokenVersion
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'admin login successfully',
        data: {token}
    });
});

export const createAdmin = asyncHandler(async (req, res, next) => {
    const {name, userName, password, phone, gender, adminRole, notificationToken} = req.body;

    const newAdmin = {name, userName, password, phone, gender, adminRole};

    if (notificationToken) {
        newAdmin.notificationToken = notificationToken;
    }

    await AdminModel.create(newAdmin);

    globalResponse(req, res, {
        statusCode: 201,
        message: 'admin created successfully',
        data: null
    });
});

export const getProfile = asyncHandler(async (req, res) => {
    const admin = req.loggedUser;

    globalResponse(req, res, {
        statusCode: 200,
        message: 'Welcome to Admin',
        data: adminDTO(admin),
    });
});

export const getAllAdmins = asyncHandler(async (req, res) => {
    const adminsCount = await AdminModel.countDocuments();

    const apiFeatures = new ApiFeatures(AdminModel.find(), req.query)
        .paginate(adminsCount)
        .sort()
        .filter();

    const {paginationResult, mongooseQuery} = apiFeatures;

    const admins = await mongooseQuery;

    globalResponse(req, res, {
        statusCode: 200,
        message: 'all admins found',
        data: {
            pagination: paginationResult,
            admins: allAdminDTO(admins),
        }
    });
});

export const updateAdmin = asyncHandler(async (req, res, next) => {
    const {adminId} = req.params;
    const {name, phone, gender} = req.body;

    const admin = await AdminModel.findById(adminId);

    if (!admin) {
        return next(new ApiError('this admin not found', 404));
    }

    if (name !== undefined) admin.name = name;
    if (phone !== undefined) admin.phone = phone;
    if (gender !== undefined) admin.gender = gender;

    await admin.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'admin updated successfully',
        data: null
    });
});

export const deleteAdmin = asyncHandler(async (req, res, next) => {
});

export const blockAdmin = asyncHandler(async (req, res, next) => {
    const {adminId} = req.params;

    const admin = await AdminModel.findById(adminId);

    if (!admin) {
        return next(new ApiError('Admin not found', 404));
    }

    if (admin['isBlocked'] === true) {
        return next(new ApiError('Admin is blocked already', 400));
    }

    admin['isBlocked'] = true;
    await admin.save();


    globalResponse(req, res, {
        statusCode: 200,
        message: 'admin blocked',
        data: null
    });
});

export const activeAdmin = asyncHandler(async (req, res, next) => {
    const {adminId} = req.params;

    const admin = await AdminModel.findById(adminId);

    if (!admin) {
        return next(new ApiError('Admin not found', 404));
    }

    if (admin['isBlocked'] === false) {
        return next(new ApiError('Admin is active already', 400));
    }

    admin['isBlocked'] = false;
    await admin.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'admin active',
        data: null
    });
});

export const resetPasswordAdmin = asyncHandler(async (req, res, next) => {
    const {newPassword} = req.body;
    const {adminId} = req.params;

    const admin = await AdminModel.findById(adminId);
    if (!admin) {
        return next(new ApiError('this admin not found', 404));
    }

    admin.password = newPassword;
    await admin.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'admin reset password successfully',
        data: null,
    });
});