import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

type JWTProps = {
    id: Types.ObjectId
}

const generateJWT = (payload:JWTProps) => {

    const token = jwt.sign(payload, process.env.JWT_SIGN, {
        expiresIn: "1d"
    });

    return token;
}

export default generateJWT;