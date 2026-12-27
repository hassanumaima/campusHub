import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // send the login cookie with each request (Milestone 2)
  timeout: 10000,
});

export default api;
