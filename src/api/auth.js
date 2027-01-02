import { api} from './client';
export async function login({email, password}) {
    const response = await api.post('/auth/login',{
        email,
       password,
        // expiresInMins: 30,
    });
    return response.data;
}

export async function register({ firstName, lastName, email, password}) {
    const response = await api.post('/auth/register',{
       firstName: firstName,
       lastName: lastName,
       email:  email,
       password:  password,
        // expiresInMins: 30,
    });
    return response.data;
}
