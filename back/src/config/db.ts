import mongoose from "mongoose";
import colors from 'colors';
import dotenv from 'dotenv';
dotenv.config()

const db = async() => {

    try {

        const {connection} = await mongoose.connect(process.env.URL_DB);
        console.log(colors.bold.magenta(connection.host+':'+connection.port));
        
    } catch (error) {
        console.log('DB error connection');
    }
}

export default db;
