import bcrypt from 'bcrypt';

export const hashPassword = (password:string):string => {

    const salt =  +bcrypt.genSaltSync(10)
    const hash =  bcrypt.hashSync(password, salt);

    return hash;

}

export const comparePassword = async (newPassword:string, currentPassword:string) => {

    try {

        const password = await bcrypt.compare(newPassword, currentPassword);
        return password;
        
    } catch (error) {
        console.log(error);
    }

   
}

