import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                window.location.href = '/auth/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { name: string; email: string; password: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// Couple API
export const coupleAPI = {
    createInvite: () => api.post('/couple/create-invite'),
    acceptInvite: (inviteCode: string) =>
        api.post('/couple/accept-invite', { inviteCode }),
    getStatus: () => api.get('/couple/status'),
};

// Onboarding API
export const onboardingAPI = {
    submit: (data: {
        communicationStyle: string;
        emotionalNeeds: string[];
        comfortLevel: 'low' | 'medium' | 'high';
        preferences?: any;
    }) => api.post('/onboarding/submit', data),
    getStatus: () => api.get('/onboarding/status'),
};

// Tasks API
export const tasksAPI = {
    getDaily: () => api.get('/tasks/daily'),
    generate: () => api.post('/tasks/generate'),
    complete: (taskId: string) => api.post(`/tasks/${taskId}/complete`),
    getHistory: () => api.get('/tasks/history'),
};

// Feedback API
export const feedbackAPI = {
    submit: (data: {
        taskId: string;
        emotionFelt: string;
        satisfactionLevel: number;
        textResponse?: string;
    }) => api.post('/feedback/submit', data),
    getHistory: () => api.get('/feedback/history'),
};

// Chat API
export const chatAPI = {
    sendMessage: (message: string) => api.post('/chat/message', { message }),
    getHistory: () => api.get('/chat/history'),
    clearHistory: () => api.delete('/chat/history'),
};
