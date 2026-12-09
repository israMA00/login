import transport from "../config/emails";

type EmailProps  = {
    name: string,
    email: string,
    token: string
}

class EmailController {

    static send = async ({name, email, token}:EmailProps) => {

        try {

           await transport().sendMail({
                from: "User login app",
                to: email,
                subject: "Confirmación de cuenta",
                text: "Confirma tu cuenta",
                html: `
                    <p>Hola ${name} para confirmar tu cuenta ingresa este token: <strong>${token}</strong> en esta url:</p>
                    <p>https://localhost:6000/example...</p>
                    
                `
            });

        } catch (error) {
            console.log('NODEMAILER ERROR');
        }



    }

}

export default EmailController;