
import axios from 'axios';

const API = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Attach access token to every request
API.interceptors.request.use((config) => {

    const token = sessionStorage.getItem('access_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Automatically refresh expired access tokens
API.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry
        ) {

            originalRequest._retry = true;

            const refreshToken = sessionStorage.getItem('refresh_token');

            if (!refreshToken) {
                sessionStorage.clear();
                window.location.href = '/login';
                return Promise.reject(error);
            }

            try {

                const response = await axios.post(
                    'http://127.0.0.1:8000/api/auth/token/refresh/',
                    {
                        refresh: refreshToken
                    }
                );

                const newAccessToken = response.data.access;

                sessionStorage.setItem(
                    'access_token',
                    newAccessToken
                );

                // Update refresh token if rotation is enabled
                if (response.data.refresh) {
                    sessionStorage.setItem(
                        'refresh_token',
                        response.data.refresh
                    );
                }

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return API(originalRequest);

            } catch (refreshError) {

                sessionStorage.clear();
                window.location.href = '/login';

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default API;
