import {hash, compare} from 'bcryptjs';

import {Schema, model} from 'mongoose'

const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'name is required'],
        trim: true,
        minLength: [2, 'name is too short'],
        maxLength: [80, 'name is too long'],
    },
    email: {
        type: String,
        required: [true, 'email is required'],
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
    },
    gender: {
        type: String,
        enum: ["male", "female"],
    },
    profileImage: {
        public_id: String,
        secure_url: String,
    },
    addresses: [
        {
            label: {type: String, trim: true},
            fullName: {type: String, trim: true},
            phone: {type: String, trim: true},
            country: {type: String, trim: true}, // Egypt
            state: {type: String, trim: true},  // Giza
            city: {type: String, trim: true},   // October
            street: {type: String, trim: true},
            building: {type: String, trim: true},
            apartment: {type: String, trim: true},
            postalCode: {type: String, trim: true},
            latitude: {type: Number, min: -90, max: 90},
            longitude: {type: Number, min: -180, max: 180},
            isDefault: {type: Boolean, default: false},
        }
    ],

    notificationToken: String,
    verificationCode: String,
    verificationCodeExpired: Date,
    verificationTokenVersion: {type: Number, default: 0},
    browserTokenVersion: {type: Number, default: 0},
    isEmailVerified: {type: Boolean, default: false},
    isBlocked: {type: Boolean, default: false, index: true},
    passwordChangedAt: Date,
}, {timestamps: true});

userSchema.pre(/^save/, async function () {
    if (this.isModified('password')) {
        this.password = await hash(this.password, 8);
        this.passwordChangedAt = new Date();
        this.browserTokenVersion += 1;
    }
});

userSchema.methods.comparePasswordWithHashedPassword = async function (password) {
    if (!this.password) return false;
    return await compare(password, this.password);
}

export const UserModel = model('user', userSchema);