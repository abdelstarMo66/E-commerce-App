import jwt from 'jsonwebtoken'

import crypto from "crypto";
import {Variables} from "../../config/variables.js";

export const generateToken = (payload) => jwt.sign(
    payload,
    Variables.JWT_SECRET_KEY,
    {expiresIn: Variables.JWT_EXPIRE_TIME}
);

export const generateActivationCode = () => Math.floor(1000 + Math.random() * 9000).toString();

export const hashActivationCode = (activateCode) => crypto.createHash('sha256').update(activateCode).digest('hex')