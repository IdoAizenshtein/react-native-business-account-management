import {Alert, Platform} from 'react-native';
import {getApp} from '@react-native-firebase/app';
import {
    AuthorizationStatus,
    getMessaging,
    getToken,
    hasPermission,
    isDeviceRegisteredForRemoteMessages,
    onTokenRefresh,
    registerDeviceForRemoteMessages,
    requestPermission,
} from '@react-native-firebase/messaging';
import {LocaleConfig} from 'react-native-calendars';
import {
    changePasswordApi,
    messagesCountApi,
    otpTokenApi,
    resetPasswordApi,
    searchkeyApi,
    signupCreateApi,
    tokenApi,
    updatePushNotificationData,
    userApi,
} from '../../api';
import {
    CHANGE_PASSWORD,
    GET_MESSAGES_COUNT,
    GET_SEARCHKEY,
    GET_USER,
    LOGIN,
    LOGOUT,
    OTP_LOGIN,
    RESET_PASSWORD,
    SEND_PUSH_NOTIFICATION_TOKEN,
    SET_PUSH_NOTIFICATION_TOKEN,
    SIGNUP_CREATE,
} from '../constants/auth';
import {setLangDirection} from './lang';
import i18n from '../../locales/i18n';
import {getLang, isRtl} from '../../utils/func';
import AppTimezone from '../../utils/appTimezone';
import DeviceInfo from 'react-native-device-info';
import * as RNLocalize from 'react-native-localize';
import AsyncStorage from '@react-native-async-storage/async-storage';

let tokenRefreshListener = () => {
};

export function login({username, password, rememberMe, gRecaptcha}) {
    const body = {
        body: {
            username,
            password,
            rememberMe,
            gRecaptcha,
            systemName: DeviceInfo.getSystemName(),
            systemVersion: DeviceInfo.getSystemVersion(),
            version: DeviceInfo.getVersion(),
            brand: DeviceInfo.getBrand(),
            model: DeviceInfo.getModel(),
            timezone: RNLocalize.getTimeZone(),
        },
    };
    return dispatch => {
        return dispatch({
            type: LOGIN.START,
            async: tokenApi.post(body),
        });
    };
}

export function otpLogin(code) {
    return dispatch => {
        return dispatch({
            type: OTP_LOGIN.START,
            async: otpTokenApi.post({query: {code}}),
        });
    };
}

export function resetPassword(username) {
    return dispatch => {
        return dispatch({
            type: RESET_PASSWORD.START,
            async: resetPasswordApi.post({query: {username}}),
        });
    };
}

export function changePassword(newPassword, oldPassword) {
    return dispatch => {
        return dispatch({
            type: CHANGE_PASSWORD.START,
            async: changePasswordApi.post({
                body: {
                    newPassword,
                    oldPassword,
                },
            }),
        });
    };
}

export function getUser() {
    return dispatch => {
        return dispatch({
            type: GET_USER.START,
            async: userApi.get().then(user => {
                AppTimezone.setZone = user.zone ? user.zone : 'Asia/Jerusalem';
                const lang = getLang(user.language);
                i18n.changeLanguage(lang);
                LocaleConfig.defaultLocale = lang;
                dispatch(setLangDirection(isRtl(user.language)));
                return user;
            }),
        });
    };
}

export function getSearchkey() {
    return dispatch => {
        return dispatch({
            type: GET_SEARCHKEY.START,
            async: searchkeyApi.post({body: {}}).then(searchkey => {
                return searchkey;
            }),
        });
    };
}

export function logout() {
    return dispatch => {
        // messaging().deleteToken()
        clearAll().then(r => {
            tokenRefreshListener();
            dispatch({type: LOGOUT});
        });
    };
}

async function clearAll() {
    try {
        await AsyncStorage.clear();
    } catch (e) {
        // clear error
    }
    console.log('Done.');
}

export function getMessagesCount(companyId) {
    return dispatch => {
        return dispatch({
            type: GET_MESSAGES_COUNT.START,
            async: messagesCountApi.post({body: {uuid: companyId}}),
        });
    };
}

export function fcmTokenRegister() {
    return dispatch => {
        return dispatch({
            type: SET_PUSH_NOTIFICATION_TOKEN.START,
            async: (async () => {
                const app = getApp();
                const msg = getMessaging(app);
                const status = await hasPermission(msg);
                const AUTHORIZED = AuthorizationStatus.AUTHORIZED;
                if (!isDeviceRegisteredForRemoteMessages(msg)) {
                    await registerDeviceForRemoteMessages(msg);
                }
                if (status !== AUTHORIZED && status !== AuthorizationStatus.PROVISIONAL) {
                    await requestPermission(msg);
                }
                const fcmToken = await getToken(msg);
                tokenRefreshListener = onTokenRefresh(msg, (fcmTokens) => {
                    console.log('---fcmToken---- tokenRefreshListener', fcmTokens);
                    return dispatch(sendFcmToken(fcmTokens));
                });
                console.log('---fcmToken----', fcmToken);
                return dispatch(sendFcmToken(fcmToken));
            })(),
        });
    };
}

export function sendFcmToken(pushToken) {
    // console.log('---sendFcmToken----', JSON.stringify({ osdesc: Platform.OS, pushToken } ))
    return dispatch => {
        return dispatch({
            type: SEND_PUSH_NOTIFICATION_TOKEN.START,
            async: updatePushNotificationData.post({
                body: {
                    osdesc: Platform.OS,
                    pushToken,
                },
            }),
        });
    };
}

export function signupCreate(obj) {
    return dispatch => {
        return dispatch({
            type: SIGNUP_CREATE.START,
            async: signupCreateApi.post(obj),
        });
    };
}

export function showAlert(title, body) {
    Alert.alert(
        title,
        body,
        [
            {
                text: 'OK',
                onPress: () => console.log('OK Pressed'),
            },
        ],
        {cancelable: false},
    );
}