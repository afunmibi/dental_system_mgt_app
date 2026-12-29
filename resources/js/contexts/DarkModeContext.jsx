import { createContext, useContext, useState, useEffect } from 'react';

const DarkModeContext = createContext(null);

export function DarkModeProvider({ children }) {
    const [dark, setDark] = useState(() => localStorage.getItem('darkMode') === 'true');

    useEffect(() => {
        document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
        localStorage.setItem('darkMode', dark);
    }, [dark]);

    return <DarkModeContext.Provider value={{ dark, toggle: () => setDark(d => !d) }}>{children}</DarkModeContext.Provider>;
}

export const useDarkMode = () => useContext(DarkModeContext);
