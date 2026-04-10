import {SET_ALERTS} from '../constants/alerts'

export function setAlerts(payload) {
    return dispatch => dispatch({type: SET_ALERTS, payload})
}