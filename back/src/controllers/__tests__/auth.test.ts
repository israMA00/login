import request from 'supertest';
import server from '../../server';
import mongoose from 'mongoose';
import User from '../../models/User';
import * as hash from '../../utils/hash';
import { createToken } from '../../utils/token';
import Token from '../../models/Token';
import EmailController from '../../email/emailController';
import * as jsonWebToken from '../../utils/jwt';


beforeEach(async () => {

    const collections = mongoose.connection.collections;

    for (const key in collections) {
        await collections[key].deleteMany({});
    }
});

afterEach(async () => {
    jest.restoreAllMocks();
});

describe('POST in URL api/user/register', () => {

    test('Input name shuold not be empty', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors[0].msg).toBe('Escribe tu nombre');


    });

    test('Input email should be valid email', async () => {

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isracorreo.com",
            password: "password",
            repeatPassword: "password"

        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors[0].msg).toBe('Correo inválido');

        expect(response.status).not.toBe(404);
    });

    test('Input password should have at least 8 caracteres', async () => {

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "passwo",
            repeatPassword: "password"

        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(2);


        expect(response.status).not.toBe(404);
    });

    test('Input repeatPassword must be the same as password', async () => {

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password123"

        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);
        expect(response.body.errors[0].msg).toBe('La contrasena no es la misma');

        expect(response.status).not.toBe(404);
    });

    test('should not exist an user email repeated', async () => {

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
        });

        expect(user).not.toBeNull();

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"
        });

        expect(response.status).toBe(409);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toBe('Usuario ya está registrado');
    });

    test('should function return a hashed password', async () => {

        const password = "password";

        const response = hash.hashPassword(password);

        expect(response).not.toBe(password);
        expect(response).toBeDefined();

    });

    test('should hashed password to be assign to user password', async () => {

        const password = 'password'

        await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password,
            repeatPassword: "password"

        });

        const user = await User.findOne({ email: 'isra@correo.com' });

        expect(user).not.toBeNull();
        expect(user.password).not.toBe(password);
        expect(user.password).toBeDefined();
    });

    test('must token be created and have 6 digit', async () => {

        const token = createToken();

        expect(token).toBeDefined();
        expect(token).toHaveLength(6);
        expect(token).not.toBeNaN();

    });

    test('should new token and user id be assign to properties', async () => {

        await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        const user = await User.findOne({ email: "isra@correo.com" });
        expect(user).not.toBeNull();

        const token = await Token.findOne({ user: user._id });
        expect(token).not.toBeNull();

        expect(token.token).toBeDefined();
        expect(token.user.toString()).toBe(user._id.toString());

    });

    test('should user and token be saved in database', async () => {

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        const user = await User.findOne({ email: "isra@correo.com" });
        const token = await Token.findOne({ user: user._id });

        expect(user).not.toBeNull();
        expect(token).not.toBeNull();
        expect(response.status).toBe(201)

    });

    test('should send email confirmation', async () => {

        const sendEmail = jest.spyOn(EmailController, 'send');

        const response = await request(server).post('/api/user/register').send({

            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        const user = await User.findOne({ email: "isra@correo.com" });
        const token = await Token.findOne({ user: user._id });

        expect(sendEmail).toHaveBeenCalled();
        expect(sendEmail).toHaveBeenCalledWith({
            name: user.name,
            email: user.email,
            token: token.token
        });
        expect(response.status).toBe(201);

    });

    test('Should register a new User', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"
        });

        expect(response.status).toBe(201)

    });
});

describe('POST in URL /api/user/confirm-account', () => {

    test('token must have at least 6 caracteres', async () => {

        const response = await request(server).post('/api/user/confirm-account').send({
            token: "12345"
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);
        expect(response.body.errors[0].msg).toBe('El token debe tener 6 caracteres');

        expect(response.status).not.toBe(404);
    })

    test('Should token exist', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        expect(response.status).toBe(201);
        const user = await User.findOne({ email: "isra@correo.com" });
        expect(user).not.toBeNull();
        const tokenUser = await Token.findOne({ user: user._id });
        expect(tokenUser).not.toBeNull();

        const responseToken = await request(server).post('/api/user/confirm-account').send({
            token: "123456"
        });

        expect(responseToken.status).toBe(404);
        expect(responseToken.body).toHaveProperty('error');
        expect(responseToken.body.error).toBe("Token inválido");

        expect(responseToken.status).not.toBe(400);
    });

    test('Should user confirm propertie must be true', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        expect(response.status).toBe(201);
        const user = await User.findOne({ email: "isra@correo.com" });
        expect(user).not.toBeNull();
        const tokenUser = await Token.findOne({ user: user._id });
        expect(tokenUser).not.toBeNull();

        await request(server).post('/api/user/confirm-account').send({
            token: tokenUser.token
        });

        const userConfirm = await User.findById(tokenUser.user);


        expect(userConfirm.confirm).toBe(true);


    });

    test('should user be saved and token must be deleted', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        expect(response.status).toBe(201);

        const user = await User.findOne({ email: "isra@correo.com" });
        expect(user).not.toBeNull();

        const tokenUser = await Token.findOne({ user: user._id });
        expect(tokenUser).not.toBeNull();


        await request(server).post('/api/user/confirm-account').send({
            token: tokenUser.token
        });

        const userConfirm = await User.findById(tokenUser.user);
        const tokenDeleted = await Token.findOne({ user: userConfirm._id })

        expect(userConfirm).not.toBeNull();
        expect(userConfirm.confirm).toBe(true);

        expect(tokenDeleted).toBeNull();

    });

    test('Should user be confirm', async () => {

        const response = await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"

        });

        expect(response.status).toBe(201);

        const user = await User.findOne({ email: "isra@correo.com" });
        expect(user).not.toBeNull();

        const tokenUser = await Token.findOne({ user: user._id });
        expect(tokenUser).not.toBeNull();


        const responseConfirmAccount = await request(server).post('/api/user/confirm-account').send({
            token: tokenUser.token
        });

        expect(responseConfirmAccount.status).toBe(200);
        expect(responseConfirmAccount.body).toHaveProperty('message');
        expect(responseConfirmAccount.body.message).toBe('Usuario confirmado exitosamente');

        expect(responseConfirmAccount.status).not.toBe(201);
    });

});

describe('POST in URL /api/user/login', () => {

    test('Should be a valid email', async () => {

        const response = await request(server).post('/api/user/login').send({
            email: 'isra@correocom',
            password: "password"
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);
        expect(response.body.errors[0].msg).toBe('Email no válido');

    });

    test('Should input password have at least 8 caracteres', async () => {

        const response = await request(server).post('/api/user/login').send({
            email: 'isra@correo.com',
            password: "passwor"
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);
        expect(response.body.errors[0].msg).toBe('Minimo 8 caracteres');

    });

    test('should send an 404 status if user do not exist', async () => {

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: "password"
        });

        expect(user).not.toBeNull();

        const response = await request(server).post('/api/user/login').send({
            email: "isra2@correo.com",
            password: "password"
        });

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toBe('El usuario no existe');

    });

    test('should function return a boolean by compare password', async () => {

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: "password"
        });

        expect(user).not.toBeNull();

        const getHashPassword = hash.hashPassword(user.password);
        user.password = getHashPassword;

        await user.save();


        const password = "password";

        //spy antes de la petición...
        const response = jest.spyOn(hash, 'comparePassword');


        await request(server).post('/api/user/login').send({
            email: "isra@correo.com",
            password
        });

        expect(response).toHaveBeenCalled();
        expect(response).toHaveBeenCalledWith(password, user.password);


        const res = response.mock.results[0].value;
        await expect(res).resolves.toEqual(expect.any(Boolean));

    });

    test('should response with status 409 if password is not correct', async () => {

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: "password"
        });

        expect(user).not.toBeNull();

        const getHashPassword = hash.hashPassword(user.password);
        user.password = getHashPassword;

        await user.save();


        const password = "password2";

        //spy antes de la petición...
        const response = jest.spyOn(hash, 'comparePassword').mockResolvedValue(false);


        const responsePassword = await request(server).post('/api/user/login').send({
            email: "isra@correo.com",
            password
        });

        expect(response).toHaveBeenCalled();
        expect(response).toHaveBeenCalledWith(password, user.password);
        expect(response).resolves.toEqual(false);

        expect(responsePassword.status).toBe(409);
        expect(responsePassword.body).toHaveProperty('error');
        expect(responsePassword.body.error).toBe('Contraseña incorrecta');


    });

    test('should response with status 409 if user is not confirm', async () => {

        //create user
        await request(server).post('/api/user/register').send({
            name: "isra",
            email: "isra@correo.com",
            password: "password",
            repeatPassword: "password"
        });


        const userEmail = await User.findOne({ email: "isra@correo.com" });
        expect(userEmail).not.toBeNull();

        const tokenUser = await Token.findOne({ user: userEmail._id });
        expect(tokenUser).not.toBeNull();

        //confirm account
        await request(server).post('/api/user/confirm-account').send({
            token: "123456"
        });

        //login
        const response = await request(server).post('/api/user/login').send({
            email: "isra@correo.com",
            password: "password"
        });

        const userConfirm = await User.findOne({ email: "isra@correo.com" });

        expect(userConfirm.confirm).toBe(false);
        expect(response.status).toBe(409);


    });

    test('should function generate a new jsonwebtoken', async () => {

        const password = "password";
        const hashedPassword = hash.hashPassword(password);

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: hashedPassword,
            confirm: true
        });

        expect(user).not.toBeNull();

        //spy
        const jwtSpy = jest.spyOn(jsonWebToken, 'generateJWT');

        const response = await request(server).post('/api/user/login').send({
            email: "isra@correo.com",
            password: "password"
        });

        expect(jwtSpy).toHaveBeenCalled();
        expect(jwtSpy).toHaveBeenCalledWith({ id: user._id });
        expect(jwtSpy).toBeDefined();

        expect(response.status).toBe(200);


    });

    test('should send a message of user logged successfully ', async () => {

        const password = "password";
        const hashedPassword = hash.hashPassword(password);

        const user = await User.create({
            name: "isra",
            email: "isra@correo.com",
            password: hashedPassword,
            confirm: true
        });

        expect(user).not.toBeNull();

        const response = await request(server).post('/api/user/login').send({
            email: "isra@correo.com",
            password: "password"
        });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('jwt');

        expect(response.body.message).toBe('Usuario logeado correctamente');


    });

});











