import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStoredToken, setStoredToken } from '../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        const token = getStoredToken();
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/auth', {
                method: 'GET',
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok && data.user) {
                setUser(data.user);
                setProfile({ ...data.user, role: data.user.rol });
            } else {
                setStoredToken(null);
                setUser(null);
                setProfile(null);
            }
        } catch (error) {
            console.error('Error verificando sesión:', error);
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
                    telefono: metadata?.telefono || ''
                })
            });
            const data = await res.json();
            if (!res.ok) {
                return { data: null, error: { message: data.error || 'Error al registrarse' } };
            }

            setStoredToken(data.token);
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
            setUser(data.user);
            setProfile({ ...data.user, role: data.user.rol });
            return { data: { user: data.user }, error: null };
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    };

    const signOut = async () => {
        setStoredToken(null);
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
