import {createReducer} from '../reduxHelpers'
import {SET_ALERTS} from '../constants/alerts'

const initialState = {
    showAlert: false,
    showPopUp: false,
    showAlertActivated: false,
    showMutavimSheet: false,
    showAlertPopupCompany: false,
    alertTokens: false,
}

export const alerts = createReducer(initialState, {
    [SET_ALERTS](state, action) {
        return {
            ...state,
            ...action.payload,
        }
    },
})


