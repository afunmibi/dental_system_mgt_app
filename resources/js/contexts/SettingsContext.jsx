import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api';

const SettingsContext = createContext(null);

// Currency symbol map — currency is driven by the global settings (default NGN / naira).
const CURRENCY_SYMBOLS = { NGN: '₦', USD: '$', EUR: '€', GBP: '£', GHS: 'GH₵', KES: 'KSh', ZAR: 'R' };

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState({
        hospital_name: 'Dental Specialist Hospital',
        hospital_address: '',
        hospital_phone: '',
        hospital_email: '',
        currency: 'NGN',
    });

    useEffect(() => {
        api.get('/settings').then(r => setSettings(s => ({ ...s, ...r.data.data }))).catch(() => {});
    }, []);

    /** Format a number as money using the configured currency, e.g. ₦15,000.00 */
    const formatMoney = useCallback((value) => {
        const num = Number(value ?? 0);
        const symbol = CURRENCY_SYMBOLS[settings.currency] ?? (settings.currency + ' ');
        const safe = Number.isFinite(num) ? num : 0;
        return symbol + safe.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }, [settings.currency]);

    const currencySymbol = CURRENCY_SYMBOLS[settings.currency] ?? settings.currency;

    return (
        <SettingsContext.Provider value={{ settings, formatMoney, currencySymbol }}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => useContext(SettingsContext);
