import React, { useState, useContext, useCallback, useEffect } from 'react';
import Cookies from 'js-cookie';
import * as study from '../study/record';

const AppContext = React.createContext();

export const AppProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [record, setRecord] = useState(study.load);

    useEffect(() => study.save(record), [record]);

    // change: object or function(record) -> object. event: name kept in the time log.
    const updateRecord = useCallback((change, event, data) => setRecord((r) => ({
        ...r, ...(typeof change === 'function' ? change(r) : change),
        events: event ? [...r.events, { time: new Date().toISOString(), event, ...data }] : r.events
    })), []);

    const saveContextToCookie = () => Cookies.set('user', JSON.stringify(user));
    const loadContextFromCookie = (setInitializing) => {
        !!user && setUser(JSON.parse(Cookies.get('user') || '{}'));
        setInitializing(false);
    };

    const updateUser = (userVal) => setUser(userVal);
    const getUser = () => user;

    return (
        <AppContext.Provider value={{ record, updateRecord, updateUser, getUser, saveContextToCookie, loadContextFromCookie }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
