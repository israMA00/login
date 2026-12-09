import mongoose, { Document, Schema } from "mongoose";


interface IUser extends Document {
    name: string,
    email: string,
    password: string,
    confirm: boolean
}

const userSchema:Schema = new Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true,
        minlength: 8,
    },
    
    confirm: {
        type: Boolean,
        default: false
    }
},

{timestamps: true}

);

const User = mongoose.model<IUser>('User', userSchema);
export default User;






