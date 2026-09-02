import axios from 'axios';

// Create a re-usable 'instance' of axios with the base URL
const api = axios.create({
    baseURL: 'http://localhost:5000/api' // Your backend server URL
});

/*
  This is an "interceptor". It's a powerful feature of axios.
  It will automatically add the 'x-auth-token' header to *every* request
  that goes out, as long as a token is found in localStorage.
*/
api.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// --- Auth Service ---
export const register = (userData) => api.post('/auth/register', userData);
export const login = (userData) => api.post('/auth/login', userData);
export const getMyData = () => api.get('/auth/me');

// --- Account Service ---
export const getMyAccounts = () => api.get('/accounts/my-accounts');
export const transferMoney = (transferData) => api.post('/accounts/transfer', transferData);


// --- ADD THIS NEW SECTION ---
// --- Transaction Service ---
export const getTransactions = (accountId) => api.get(`/transactions/${accountId}`);
// --- END OF NEW SECTION ---


// --- ADD THIS NEW SECTION ---
// --- Loan Service ---
export const applyForLoan = (loanData) => api.post('/loans/apply', loanData);
export const getMyLoans = () => api.get('/loans/my-loans');
// --- END OF NEW SECTION ---

export default api;