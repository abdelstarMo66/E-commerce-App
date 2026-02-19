import winston from 'winston';
import {Variables} from "../../config/variables.js";

const logger = winston.createLogger({
    level: 'error',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log' }),
        new winston.transports.Console({ format: winston.format.simple() })
    ],
});

const sendErrorDeveloperEnv = (error, req, res) => {
    logger.error({
        message: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
    });
    return res.status(error.statusCode).json({
        status: error.status,
        statusCode: error.statusCode,
        message: error.message,
        stack: error.stack,
    });
}

const sendErrorProductionEnv = (error, req, res) => {
    logger.error({
        message: error.message,
        url: req.url,
        method: req.method,
        ip: req.ip,
    });
    return res.status(error.statusCode).json({
        status: error.status,
        statusCode: error.statusCode,
        message: error.message,
    });
}

export const globalError = (error, req, res, next) => {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || 'error';

    if (Variables.NODE_ENV !== 'production') {
        sendErrorDeveloperEnv(error, req, res);
    } else {
        sendErrorProductionEnv(error, req, res);
    }
}