import mongoose from 'mongoose';
import {Variables} from "./variables.js";

export const databaseConnection = () => {
    console.log("\x1b[34m%s\x1b[0m", `Database Connection On URL ${Variables.MONGO_URL}.`);
    mongoose.connect(Variables.MONGO_URL, {
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    }).then((connection) => {
        console.log("\x1b[32m%s\x1b[0m", `Database Connection Connected Successfully on host ${connection.connection.host}.`);
    }).catch((err) => {
        console.log("\x1b[31m%s\x1b[0m", `Database Connection Error: ${err}`);
    });
}