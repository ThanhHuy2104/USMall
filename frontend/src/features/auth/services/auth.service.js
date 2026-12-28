import api from '../../../services/api.js';

export async function signin(credentials) {
    const { data } = await api.post(
        '/auth/signin',
        credentials
    );

    return data;
}

export async function logout() {
    const { data } = await api.post(
        '/auth/logout'
    );

    return data;
}