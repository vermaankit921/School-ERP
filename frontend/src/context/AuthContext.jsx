import { AuthContext } from './AuthState';
import { useState, useEffect } from 'react';

export const AuthProvider = ({ children }) => {
  const [initial] = useState(() => {
    const read = key => sessionStorage.getItem(key) || localStorage.getItem(key);
    try {
      if (!read('token') || !read('user')) return {};
      return { user: JSON.parse(read('user')), profile: JSON.parse(read('profile') || 'null') };
    } catch {
      return {};
    }
  });
  const [user, setUser] = useState(initial.user ?? null);
  const [profile, setProfile] = useState(initial.profile ?? null);
  const loading = false;

  useEffect(() => {
    if (!initial.user) return;
    for (const key of ['user', 'profile', 'token']) {
      const value = sessionStorage.getItem(key) || localStorage.getItem(key);
      if (value) sessionStorage.setItem(key, value);
    }
  }, [initial]);

  const login = (userData, token, profileData = null, rememberMe = false) => {
    setUser(userData);
    setProfile(profileData);

    // Always set in sessionStorage (current tab)
    sessionStorage.setItem('user', JSON.stringify(userData));
    sessionStorage.setItem('token', token);
    if (profileData) {
      sessionStorage.setItem('profile', JSON.stringify(profileData));
    }

    // Also set in localStorage if "Remember Me" is checked
    if (rememberMe) {
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', token);
      if (profileData) {
        localStorage.setItem('profile', JSON.stringify(profileData));
      }
    }
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    // Clear both storages
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('profile');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('profile');
  };

  return (
    <AuthContext.Provider value={{ user, profile, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
