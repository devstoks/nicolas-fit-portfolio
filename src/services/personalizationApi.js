// services/personalizationApi.js
import apiClient from './api';

const BASE_URL = '/api/personalization';

export const getPersonalization = async () => {
    try {
        const response = await apiClient.api.get(BASE_URL);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar personalização:', error);
        return {
            homeBackground: '',
            printsBackground: '',
            prints: [],
            socialLinks: {
                instagram: '',
                twitter: '',
                email: '',
                github: '',
                linkedin: '',
                youtube: ''
            }
        };
    }
};

export const savePersonalization = async (data) => {
    try {
        const response = await apiClient.api.put(BASE_URL, data);
        return response.data;
    } catch (error) {
        console.error('Erro ao salvar personalização:', error);
        throw error;
    }
};