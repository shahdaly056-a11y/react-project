import { useState } from 'react';
import { AuthContext } from './AuthContext';

const storage_Key = 'linkvault-auth';

function loadAuth() {
  try {
    const saved = localStorage.getItem(storage_Key);
    return saved
      ? JSON.parse(saved)
      : { user: null, token: null };
  } catch {
    return { user: null, token: null };
  }
}

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth);

  function login(data) {
    const token =
      data?.accessToken ??
      data?.token ??
      data?.jwt ??
      data?.jwtToken ??
      data?.data?.accessToken ??
      data?.data?.token ??
      null;

    const user =
      data?.user ??
      data?.result ??
      data?.data?.user ??
      data?.data?.result ??
      (() => {
        const {
          accessToken: _accessToken,
          token: _token,
          jwt: _jwt,
          jwtToken: _jwtToken,
          data: _data,
          ...rest
        } = data || {};
        return Object.keys(rest).length ? rest : null;
      })();

    const next = { user, token };
    localStorage.setItem(storage_Key, JSON.stringify(next));

    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }

    setAuth(next);
  }

  function logout() {
    localStorage.removeItem(storage_Key);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ user: null, token: null });
  }

  const value = {
    user: auth.user,
    token: auth.token,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
