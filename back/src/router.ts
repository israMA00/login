import { Router } from "express";
import UserController from "./controllers/userController";
import { body } from "express-validator";
import validationsErrors from "./middlewares/validationErrors";

const router = Router();

router.post('/register',

    body('name')
    .notEmpty().withMessage('Escribe tu nombre')
    .isString().withMessage('Nombre inválido'),

    body('email')
    .notEmpty().withMessage('Escribe tu correo')
    .isEmail().withMessage('Correo inválido'),

    body('password')
    .notEmpty().withMessage('Escribe tu contrasena')
    .isLength({min:8}).withMessage('Minimo 8 caracteres'),

    body('repeatPassword')
    .notEmpty().withMessage('Escribe tu contrasena')
    .custom((value, {req}) => {
        if(req.body.password !== value){
            throw new Error('La contrasena no es la misma')
        }
        return true;
    }),

    validationsErrors,
    UserController.register);

router.post('/confirm-account', 
    
    body('token')
    .notEmpty().withMessage('Token vacio')
    .isString().withMessage('Token inválido')
    .isLength({min: 6}).withMessage('El token debe tener 6 caracteres'),
    validationsErrors,
    UserController.confirmAccount);

router.post('/login', 

    body('email')
    .notEmpty().withMessage('Escribe tu correo')
    .isEmail().withMessage('Email no válido'),

    body('password')
    .notEmpty().withMessage('Escribe tu contraseña')
    .isLength({min: 8}).withMessage('Minimo 8 caracteres'),

    validationsErrors,

    UserController.login
)



export default router;

