import {SET_COMPANY_UI} from '../constants/companyUi'

export function setCompanyUi(payload) {
    return dispatch => dispatch({type: SET_COMPANY_UI, payload})
}