import {Router} from 'express';

import {
    loginAdmin,
    createAdmin,
    getProfile,
    getAllAdmins,
    updateAdmin,
    deleteAdmin,
    blockAdmin,
    activeAdmin,
    resetPasswordAdmin
} from '../controllers/adminController.js';
import {
    loginValidation,
    createValidation,
    adminValidation,
    resetPasswordValidation,
} from '../validations/adminValidation.js';
import {handleValidationResult} from '../middlewares/handleValidationResult.js';
import {verifyBrowserToken} from "../middlewares/verifyTokens.js";
import {allowManagerAdmin, allowWorkerAdmin, permissionValidate} from "../middlewares/handleAllowed.js";

const router = Router();

router.post('/login', loginValidation, handleValidationResult, loginAdmin);

router.use(verifyBrowserToken, allowManagerAdmin);

router.route('/',)
    .get(permissionValidate, getAllAdmins)
    .post(permissionValidate, createValidation, handleValidationResult, createAdmin);

router.route('/:adminId')
    .patch(permissionValidate, adminValidation, handleValidationResult, updateAdmin,)
    .delete(permissionValidate, adminValidation, handleValidationResult, deleteAdmin);

router.post('/block/:adminId', permissionValidate, adminValidation, handleValidationResult, blockAdmin);

router.post('/active/:adminId', permissionValidate, adminValidation, handleValidationResult, activeAdmin);

router.patch('/resetPassword/:adminId',
    permissionValidate, resetPasswordValidation,
    adminValidation, handleValidationResult,
    resetPasswordAdmin
);

router.get('/profile', allowWorkerAdmin, permissionValidate, getProfile);

export default router;