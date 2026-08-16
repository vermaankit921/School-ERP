import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check sessionStorage first (current tab), then localStorage (remember me)
    const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
    const storedProfile = sessionStorage.getItem('profile') || localStorage.getItem('profile');
    const storedToken = sessionStorage.getItem('token') || localStorage.getItem('token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
      // Also set in sessionStorage for this tab
      sessionStorage.setItem('user', storedUser);
      sessionStorage.setItem('token', storedToken);
      if (storedProfile) sessionStorage.setItem('profile', storedProfile);
    }
    setLoading(false);
  }, []);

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

export const useAuth = () => useContext(AuthContext);