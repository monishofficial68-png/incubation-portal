import axios from 'axios';

const StudentAPI = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/student-portal`
      : `http://${window.location.hostname}:5000/api/student-portal`,
});

StudentAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('studentToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

StudentAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('studentToken');
      localStorage.removeItem('studentInfo');
      if (window.location.pathname !== '/student/login') {
        window.location.href = '/student/login';
      }
    }
    return Promise.reject(error);
  }
);

export default StudentAPI;
