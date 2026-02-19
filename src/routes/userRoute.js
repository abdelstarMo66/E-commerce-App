import {Router} from 'express';

import {
    getAllUsers,
    getUser,
    updateUser,
    deleteUser,
    blockUser,
    activeUser,
    getProfile,
    changePassword,
    getAddresses,
    setAddressDefault,
    addAddress,
    deleteAddress,
} from '../controllers/userController.js';
import {
    userValidation,
    updateUserValidation,
    changePasswordValidation,
    addressValidation,
    addAddressValidation
} from '../validations/userValidation.js';
import {handleValidationResult} from '../middlewares/handleValidationResult.js';
import {verifyBrowserToken} from "../middlewares/verifyTokens.js";
import {allowManagerAdmin, allowUser, allowWorkerAdmin, permissionValidate} from "../middlewares/handleAllowed.js";


const router = Router();

router.use(verifyBrowserToken)

router.route('/profile')
    .get(allowUser, permissionValidate, getProfile)
    .patch(allowUser, permissionValidate, updateUserValidation, handleValidationResult, updateUser)
    .delete(allowUser, permissionValidate, deleteUser);

router.patch('/changePassword',
    allowUser, permissionValidate,
    changePasswordValidation, handleValidationResult,
    changePassword
);

router.route('/address')
    .get(allowUser, permissionValidate, getAddresses)
    .post(allowUser, permissionValidate, addAddressValidation, handleValidationResult, addAddress);

router.route('/address/:addressId')
    .delete(allowUser, permissionValidate, addressValidation, handleValidationResult, deleteAddress)
    .patch(allowUser, permissionValidate, addressValidation, handleValidationResult, setAddressDefault);

router.use(allowWorkerAdmin, allowManagerAdmin, permissionValidate);

router.get('/', getAllUsers);

router.route('/:userId')
    .get(userValidation, handleValidationResult, getUser)
    .patch(updateUserValidation, handleValidationResult, updateUser)
    .delete(userValidation, handleValidationResult, deleteUser);

router.post('/block/:userId', userValidation, handleValidationResult, blockUser);

router.post('/active/:userId', userValidation, handleValidationResult, activeUser);

export default router;
