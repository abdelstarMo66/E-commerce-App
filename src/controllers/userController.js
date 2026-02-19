import {asyncHandler} from "../middlewares/asyncHandler.js";
import {globalResponse} from "../middlewares/globalResponse.js";
import {ApiError} from "../utils/apiError.js";
import {ApiFeatures} from "../utils/apiFeatures.js";
import {allUsersDTO, userAddressDTO, userDTO} from "../dto/userDTO.js";
import {UserModel} from "../models/userModel.js";
import {generateToken} from "../utils/generateHelper.js";
import {TokenPayloadEntity} from "../entities/tokenPayloadEntity.js";
import {ACCOUNT_ROLES, TOKEN_TYPES} from "../utils/enums.js";

export const getAllUsers = asyncHandler(async (req, res) => {
    const usersCount = await UserModel.countDocuments();

    const apiFeatures = new ApiFeatures(UserModel.find(), req.query)
        .paginate(usersCount).sort().filter().fields();

    const {paginationResult, mongooseQuery} = apiFeatures;

    const users = await mongooseQuery;

    globalResponse(req, res, {
        statusCode: 200,
        message: 'users found successfully',
        data: {
            pagination: paginationResult,
            users: allUsersDTO(users),
        }
    });
});

export const getUser = asyncHandler(async (req, res, next) => {
    const {userId} = req.params;

    const user = await UserModel.findById(userId).select('-password -__v');

    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user data retrieved successfully',
        data: userDTO(user),
    });
});

export const updateUser = asyncHandler(async (req, res, next) => {
    const userId = req.params.userId || req.loggedUser._id;
    const {name, phone, gender} = req.body;

    const user = await UserModel.findById(userId);

    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (gender !== undefined) updateData.gender = gender;

    await UserModel.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user updated successfully',
        data: null,
    })
});

export const deleteUser = asyncHandler(async (req, res, next) => {
});

export const blockUser = asyncHandler(async (req, res, next) => {
    const {userId} = req.params;

    const user = await UserModel.findByIdAndUpdate(
        userId,
        { isBlocked: true },
        { new: true, runValidators: true }
    );

    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    if (user.isBlocked) {
        return next(new ApiError('User is blocked already', 400));
    }

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user blocked successfully',
        data: null
    });
});

export const activeUser = asyncHandler(async (req, res, next) => {
    const {userId} = req.params;

    const user = await UserModel.findByIdAndUpdate(
        userId,
        { isBlocked: false },
        { new: true, runValidators: true }
    );

    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    if (!user.isBlocked) {
        return next(new ApiError('User is active already', 400));
    }

    globalResponse(req, res, {
        statusCode: 200,
        message: 'user activated successfully',
        data: null
    });
});

export const getProfile = asyncHandler(async (req, res) => {
    const profile = req.loggedUser;

    globalResponse(req, res, {
        statusCode: 200,
        message: 'profile successfully',
        data: userDTO(profile),
    });
});

export const changePassword = asyncHandler(async (req, res, next) => {
    const {password, newPassword} = req.body;

    const user = await UserModel.findById(req.loggedUser._id);

    const isOldPasswordMatched = await user.comparePasswordWithHashedPassword(password);

    if (!isOldPasswordMatched) {
        return next(new ApiError('old password is not correct', 400));
    }

    user.password = newPassword;
    await user.save();

    const token = generateToken(new TokenPayloadEntity(
        user['_id'],
        ACCOUNT_ROLES.USER,
        TOKEN_TYPES.BROWSER,
        user['browserTokenVersion']
    ));

    globalResponse(req, res, {
        statusCode: 200,
        message: 'password changed successfully',
        data: {
            token
        }
    })
});

export const getAddresses = asyncHandler(async (req, res) => {
    const user = req.loggedUser;

    globalResponse(req, res, {
        statusCode: 200,
        message: 'get addresses successfully',
        data: user.addresses.map(userAddressDTO)
    });
});

export const addAddress = asyncHandler(async (req, res) => {
    const {
        label, fullName, phone, country, state, city, street,
        building, apartment, postalCode, latitude, longitude
    } = req.body;
    const userId = req.loggedUser._id;

    const user = await UserModel.findById(userId);

    const newAddress = {
        label, fullName, phone, country, state, city, street,
        building, apartment, postalCode, latitude, longitude
    }

    if (user['addresses'].length < 1) {
        newAddress['isDefault'] = true;
    }

    user['addresses'].push(newAddress);
    await user.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'address add successfully',
        date: null,
    });
});

export const deleteAddress = asyncHandler(async (req, res, next) => {
    const {addressId} = req.params;

    const user = await UserModel.findById(req.loggedUser._id);

    const addressIndex = user.addresses.findIndex(address => address._id.toString() === addressId);
    if (addressIndex === -1) {
        return next(new ApiError("Address not found", 404));
    }

    const address = user.addresses.id(addressId);
    if (address.isDefault) {
        return next(new ApiError('This address is default can not deleted', 400));
    }

    user.addresses.splice(addressIndex, 1);
    await user.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'address removed successfully',
        date: null,
    });
});

export const setAddressDefault = asyncHandler(async (req, res, next) => {
    const {addressId} = req.params;

    const user = await UserModel.findById(req.loggedUser._id);

    const address = user.addresses.id(addressId);
    if (!address) {
        return next(new ApiError("Address not found", 404));
    }

    user.addresses.forEach((addr) => {
        addr.isDefault = false;
    });

    address.isDefault = true;
    await user.save();

    globalResponse(req, res, {
        statusCode: 200,
        message: 'address is a default',
        date: null,
    });
});
