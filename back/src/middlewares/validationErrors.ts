import { Response, Request, NextFunction } from "express"
import { validationResult } from "express-validator"


const validationsErrors = (req:Request, res:Response, next:NextFunction) => {

    const validation = validationResult(req);

    if(!validation.isEmpty()){
        return res.status(400).json({errors: validation.array()})
    }

    next();

}

export default validationsErrors;