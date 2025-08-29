import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    console.log('AuthContext - storedUser:', storedUser); // Debugging line
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
    console.log('AuthContext - loading:', false); // Debugging line
  }, []);

  console.log('AuthContext - user:', user, 'loading:', loading); // Debugging line

  const login = async (email, password) => {
    try {
      const response = await api.login(email, password);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error.response.data.message;
    }
  };

  const register = async (organizationName, name, email, password) => {
    try {
      const response = await api.register(organizationName, name, email, password);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error.response.data.message;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
