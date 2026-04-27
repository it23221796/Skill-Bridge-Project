import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const getStoredUser = () => {
  const storedUser = localStorage.getItem('user');

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch (error) {
    localStorage.removeItem('user');
    return null;
  }
};

const getStoredFreshRegistration = () => localStorage.getItem('isFreshRegistration') === 'true';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isFreshRegistration, setIsFreshRegistration] = useState(getStoredFreshRegistration);

  const login = (userData, token, options = {}) => {
    const freshRegistration = Boolean(options.isFreshRegistration);

    setUser(userData);
    setToken(token);
    setIsFreshRegistration(freshRegistration);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('isFreshRegistration', String(freshRegistration));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsFreshRegistration(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isFreshRegistration');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isFreshRegistration, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
