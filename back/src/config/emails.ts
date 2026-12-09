import nodemailer, { TransportOptions } from "nodemailer";
import dotenv from 'dotenv';
dotenv.config();


const transport = ()=> {

    const emailOptions = {
        host:process.env.SMTP_HOST,
        port:process.env.SMTP_PORT,
        auth: {
            user:process.env.SMTP_USER,
            pass:process.env.SMTP_PASS
        }
    }
    
    const res = nodemailer.createTransport(emailOptions)
    return res;
}

export default transport;

