import {Schema, model} from 'mongoose';
import {compare, hash} from "bcryptjs";

import {ADMIN_ROLES} from "../utils/enums.js";

const adminSchema = new Schema({
    name: {
        type: String,
        required: [true, 'name is required'],
        trim: true,
        minLength: [2, 'name is too short'],
        maxLength: [80, 'name is too long'],
    },
    userName: {
        type: String,
        required: [true, 'user name is required'],
        trim: true,
        unique: true,
        lowercase: true,
        index: true,
    },
    password: {
        type: String,
        required: true,
        validate: {
            validator: function (value) {
                if (!this.isModified('password')) return true;

                return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/
                    .test(value);
            },
            message: 'password weak'
        }
    },
    phone: {
        type: String,
        trim: true,
        index: true,
        unique: true,
    },
    gender: {
        type: String,
        enum: ["male", "female"],
    },
    profileImage: {
        public_id: String,
        secure_url: String,
    },
    adminRole: {
        type: String,
        enum: [ADMIN_ROLES.MANAGER, ADMIN_ROLES.WORKER],
    },

    browserTokenVersion: {type: Number, default: 0},
    notificationToken: String,
    isBlocked: {type: Boolean, default: false},
}, {timestamps: true});

adminSchema.pre(/^save/, async function () {
    if (this.isModified('password')) {
        this.password = await hash(this.password, 8);
        this.browserTokenVersion += 1;
    }
});

adminSchema.methods.comparePasswordWithHashedPassword = async function (password) {
    if (!this.password) return false;
    return await compare(password, this.password);
}

export const AdminModel = model('admin', adminSchema);

