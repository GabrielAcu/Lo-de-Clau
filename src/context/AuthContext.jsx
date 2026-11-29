import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStoredToken, setStoredToken } from '../lib/supabase';

const USER_CACHE_KEY = 'lodeclau_auth_user';

const getCachedUser = () => {
    try {
        const raw = localStorage.getItem(USER_CACHE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const setCachedUser = (user) => {
    try {
        if (user) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
        else localStorage.removeItem(USER_CACHE_KEY);
    } catch {
        // ignore storage errors
    }
};

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const initialToken = getStoredToken();
    const initialUser = initialToken ? getCachedUser() : null;

    const [user, setUser] = useState(initialUser);
    const [profile, setProfile] = useState(initialUser ? { ...initialUser, role: initialUser.rol } : null);
    const [loading, setLoading] = useState(Boolean(initialToken && !initialUser));

    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        const token = getStoredToken();
        if (!token) {
            setCachedUser(null);
            setUser(null);
            setProfile(null);
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/auth', {
                method: 'GET',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 401) {
                // Token realmente inválido o vencido (pasaron 30 días)
                setStoredToken(null);
                setCachedUser(null);
                setUser(null);
                setProfile(null);
                return;
            }

            if (!res.ok) {
                // Error temporal de red / servidor: NO borramos la sesión guardada
                return;
            }

            const data = await res.json();
            if (data.user) {
                setCachedUser(data.user);
                setUser(data.user);
                setProfile({ ...data.user, role: data.user.rol });
            } else {
                setStoredToken(null);
                setCachedUser(null);
                setUser(null);
                setProfile(null);
            }
        } catch (error) {
            console.error('Error temporal verificando sesión (se mantiene caché local):', error);
        } finally {
            setLoading(false);
        }
    };

    const signUp = async (email, password, metadata = {}) => {
        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'register',
                    email,
                    password,
                    nombre: metadata?.nombre || '',
                    telefono: metadata?.telefono || '',
                    direccion: metadata?.direccion || ''
                })
            });
            const data = await res.json();
            if (!res.ok) {
                return { data: null, error: { message: data.error || 'Error al registrarse' } };
            }

            setStoredToken(data.token);
            setCachedUser(data.user);
            setUser(data.user);
            setProfile({ ...data.user, role: data.user.rol });
            return { data: { user: data.user }, error: null };
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    };

    const signIn = async (email, password) => {
        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'login',
                    email,
                    password
                })
            });
            const data = await res.json();
            if (!res.ok) {
                return { data: null, error: { message: data.error || 'Error al iniciar sesión' } };
            }

            setStoredToken(data.token);
            setCachedUser(data.user);
            setUser(data.user);
            setProfile({ ...data.user, role: data.user.rol });
            return { data: { user: data.user }, error: null };
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    };

    const signOut = async () => {
        setStoredToken(null);
        setCachedUser(null);
        setUser(null);
        setProfile(null);
        return { error: null };
    };

    const isAdmin = user?.rol === 'admin' || profile?.role === 'admin';

    return (
        <AuthContext.Provider value={{ user, profile, signUp, signIn, signOut, loading, isAdmin }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
