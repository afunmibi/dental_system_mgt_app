import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.get('/user').then(r => setUser(r.data.data)).catch(() => {
                localStorage.removeItem('token');
            }).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (identifier, password) => {
        const r = await api.post('/login', { login: identifier, password });
        localStorage.setItem('token', r.data.data.token);
        setUser(r.data.data.user);
        return r.data.data.user;
    };

    const logout = async () => {
        try { await api.post('/logout'); } catch (e) { /* ignore */ }
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
