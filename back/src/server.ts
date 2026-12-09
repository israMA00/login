import express from 'express';
import router from './router';
import db from './config/db';
import catchError from './middlewares/catchError';

const server = express();

//json..
server.use(express.json());

//connection db
db();

//routing...
server.use('/api/user', router)


//catch errors middleware
catchError


export default server;
