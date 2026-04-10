import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import appReducer from './reducers';
import asyncActionsMiddleware from './middleware/asyncActions';

const isDev = typeof __DEV__ !== 'undefined' && __DEV__;

const persistConfig = {
    timeout: 0,
    key: 'biziboxRootState',
    storage: AsyncStorage,
    allowlist: [
        'isRtl',
        'token',
        'showPopAlertCheck',
        'showPopAlertCash',
        'rememberMe',
        'taryePopupTimes',
        'showPopAlertCreateTrans',
        'mutavimPopupTimes',
    ],
};

const persistedReducer = persistReducer(persistConfig, appReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) => {
        const base = getDefaultMiddleware({
            serializableCheck: false,
            immutableCheck: isDev ? false : false,
            thunk: true,
        });
        return [asyncActionsMiddleware, ...base];
    },
});
// ...(IS_DEV ? [logger] : []),

export const persistor = persistStore(store);
