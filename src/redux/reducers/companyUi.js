import {createReducer} from '../reduxHelpers'
import {SET_COMPANY_UI} from '../constants/companyUi'

const initialState = {
    isLight: false,
    currentCompanySelected: {},
    biziboxDowngradeDate: false,
    biziboxTrialExpired: false,
    trialBlocked: false,
    trialBlockedPopup: false,
    budgetPopUpType: false,
    budgetExpiredDays: false,
    badgetPopup: false,
    oneAccount: null,
    ocrPilot: null,
}

export const companyUi = createReducer(initialState, {
    [SET_COMPANY_UI](state, action) {
        return {
            ...state,
            ...action.payload,
        }
    },
})


