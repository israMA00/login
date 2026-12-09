import { Request, Response, NextFunction } from "express";
import User from "../models/User";
import { comparePassword, hashPassword } from "../utils/hash";
import Token from "../models/Token";
import { createToken } from "../utils/token";
import EmailController from "../email/emailController";
import generateJWT from "../utils/jwt";

class UserController {

    static register = async (req: Request, res: Response, next: NextFunction) => {

        try {

            const { email, password } = req.body;

            //if user already exist..

            const userEmail = await User.findOne({ email });

            if (userEmail) {
                const error = new Error('Usuario ya está registrado');
                return res.status(404).json({ error: error.message })
            }


            const user = new User(req.body);

            //hashear password
            const getHashedPassword = hashPassword(password);
            user.password = getHashedPassword;

            //create token
            const token = new Token();
            token.token = createToken();
            token.user = user._id

            //save user and token in Database
            await Promise.all([user.save(), token.save()]);

            //send email confirmation
            await EmailController.send(
                {
                    name: user.name,
                    email: user.email,
                    token: token.token
                }
            );

            //respuesta hemos enviado un correo de confirmacion de cuenta
            res.status(200).json({ message: 'Hemos enviado un correo de confirmación a tu correo electrónico' })

        } catch (error) {
            next(error)
        }


    }

    static confirmAccount = async (req: Request, res: Response, next: NextFunction) => {

        try {

            const { token } = req.body;

            //user exist..
            const userToken = await Token.findOne({ token });

            if (!userToken) {
                const error = new Error('Token inválido');
                return res.status(404).json({ error: error.message });
            }

            //change user confirm
            const user = await User.findById(userToken.user);
            user.confirm = true;

            await Promise.all([user.save(), userToken.deleteOne()]);

            res.status(200).json({ message: 'Usuario confirmado exitosamente' });

        } catch (error) {
            next(error)
        }

    }

    static login = async (req: Request, res: Response, next: NextFunction) => {

        const { email, password } = req.body;

        try {

            //que el usuario existe con su email
            const user = await User.findOne({ email });

            if (!user) {
                const error = new Error('El usuario no existe');
                return res.status(404).json({ error: error.message });
            }

            //que la contrasena sea la misma
            const isPasswordConfirm = await comparePassword(password, user.password);

            if (!isPasswordConfirm) {
                const error = new Error('Contraseña incorrecta');
                return res.status(409).json({ error: error.message });

            }

            //que es usuario este confirmado
            if(!user.confirm){
                const error = new Error('Usuario no confirmado');
                return res.status(409).json({ error: error.message });
            }
            
            //crear json web token...
            const jwt = generateJWT({id: user._id});
            
            res.status(200).json({message: "Usuario logeado correctamente", jwt});
        
        } catch (error) {
            next(error)
        }
    }



}

export default UserController;