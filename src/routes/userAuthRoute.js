import {Router} from 'express';

import {
    register,
    verifyAccount,
    login,
    forgotPassword,
    resetPassword,
    resendVerification,
} from '../controllers/userAuthController.js'
import {
    registerValidation,
    verifyAccountValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
} from '../validations/userAuthValidation.js';
import {verifyEmailVerificationToken, verifyBrowserToken} from '../middlewares/verifyTokens.js';
import {handleValidationResult} from '../middlewares/handleValidationResult.js';

const router = Router();

router.post('/register', registerValidation, handleValidationResult, register);

router.post('/verifyAccount', verifyEmailVerificationToken, verifyAccountValidation, handleValidationResult, verifyAccount);

router.post('/login', loginValidation, handleValidationResult, login);

router.post('/forgotPassword', forgotPasswordValidation, handleValidationResult, forgotPassword);

router.post('/resetPassword', verifyBrowserToken, resetPasswordValidation, handleValidationResult, resetPassword);

router.post('/resendVerification', verifyBrowserToken, resendVerification);

export default router;