import {combineReducers} from '@reduxjs/toolkit';
import {LOGOUT} from '../constants/auth';
import {messagesCount, searchkey, token, user} from './auth';
import {companies, currentCompanyId} from './company';
import {companyUi} from './companyUi';
import {alerts} from './alerts';
import {
    accountAggregatedData,
    accountBalanceChartData,
    accountBankTrans,
    accounts,
    accountTodayTrans,
    getToken,
    selectedAccountIds,
} from './account';
import {isRtl} from './lang';
import {
    bankAccountScreenMode,
    cashFlowScreenMode,
    globalParams,
    isPopAddCashShow,
    isPopAddCheckShow,
    isPopAddCreateTransShow,
    mutavimPopupTimes,
    openedBottomSheet,
    rememberMe,
    taryePopupTimes,
} from './user';
import {creditCards} from './card';
import {slika} from './slika';
import {cashFlowAggregatedData, cashFlowBalanceChartData, cashFlowDetailsData,} from './cashFlow';
import {checksIncomeData, checksOutData} from './checks';
import {cyclicTransData, cyclicTransRecommendationsData} from './cyclicTrans';
import {bankMatchAccountData, banktransForMatchData, cashflowMatchData} from './bankMatch';

const combinedReducer = combineReducers({
    globalParams,
    openedBottomSheet,
    isRtl,
    token,
    showPopAlertCheck: isPopAddCheckShow,
    showPopAlertCash: isPopAddCashShow,
    showPopAlertCreateTrans: isPopAddCreateTransShow,
    taryePopupTimes,
    mutavimPopupTimes,
    rememberMe,
    user,
    searchkey,
    currentCompanyId,
    messagesCount,
    companies,
    companyUi,
    alerts,
    accounts,
    getToken,
    selectedAccountIds,
    bankAccountScreenMode,
    accountAggregatedData,
    accountTodayTrans,
    accountBalanceChartData,
    accountBankTrans,
    creditCards,
    slika,
    cashFlowScreenMode,
    cashFlowAggregatedData,
    cashFlowDetailsData,
    cashFlowBalanceChartData,
    checksIncomeData,
    checksOutData,
    cyclicTransData,
    cyclicTransRecommendationsData,
    bankMatchAccountData,
    banktransForMatchData,
    cashflowMatchData,
});

// Root reducer with logout handling
const rootReducer = (state, action) => {
    // When logout action is dispatched, reset state to initial state
    if (action.type === LOGOUT) {
        // We keep some values that shouldn't be cleared on logout
        const {
            isRtl: currentIsRtl,
            rememberMe: currentRememberMe,
            showPopAlertCheck: currentShowPopAlertCheck,
            showPopAlertCash: currentShowPopAlertCash,
            showPopAlertCreateTrans: currentShowPopAlertCreateTrans
        } = state;
        state = undefined;
        // Return a new state with only the values we want to keep
        return combinedReducer({
            isRtl: currentIsRtl,
            rememberMe: currentRememberMe,
            showPopAlertCheck: currentShowPopAlertCheck,
            showPopAlertCash: currentShowPopAlertCash,
            showPopAlertCreateTrans: currentShowPopAlertCreateTrans,
        }, action);
    }
    return combinedReducer(state, action);
};

export default rootReducer;