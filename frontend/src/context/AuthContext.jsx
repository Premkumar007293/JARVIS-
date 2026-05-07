import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axiosConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('jarvis_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data } = await api.get('/auth/me');
        setUser(data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        setToken(null);
        localStorage.removeItem('jarvis_token');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('jarvis_token', data.token);
      setToken(data.token);
      setUser(data);
      return data;
    } catch (error) {
      console.error('Login Error:', error);
      if (!error.response) {
        throw new Error('Server is unreachable. Please ensure the backend is running.', { cause: error });
      }
      throw new Error(error.response?.data?.message || 'Access Protocol Error', { cause: error });
    }
  };

  const signup = async (username, email, password) => {
    try {
      const { data } = await api.post('/auth/signup', { username, email, password });
      localStorage.setItem('jarvis_token', data.token);
      setToken(data.token);
      setUser(data);
      return data;
    } catch (error) {
      console.error('Signup Error:', error);
      if (!error.response) {
        throw new Error('Server is unreachable. Please ensure the backend is running.', { cause: error });
      }
      throw new Error(error.response?.data?.message || 'Registration Protocol Error', { cause: error });
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const { data } = await api.put('/auth/me', profileData);
      setUser(data);
      return data;
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        throw new Error('Server is unreachable. Please ensure the backend is running.', { cause: error });
      }
      throw new Error(error.response?.data?.message || 'Update Protocol Failure', { cause: error });
    }
  };

  const deleteAccount = async () => {
    try {
      const { data } = await api.delete('/auth/me');
      logout();
      return data;
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        throw new Error('Server is unreachable. Please ensure the backend is running.', { cause: error });
      }
      throw new Error(error.response?.data?.message || 'De-initialization Error', { cause: error });
    }
  };

  const logout = () => {
    localStorage.removeItem('jarvis_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
