import {Request, Response, NextFunction } from "express";

const catchError = (error:any, req:Request, res:Response, next:NextFunction) => {

        if(error instanceof Error){
           return res.status(500).json({error: error.message});
        }

        throw new Error('UNEXPECTED ERROR')

}

export default catchError;

