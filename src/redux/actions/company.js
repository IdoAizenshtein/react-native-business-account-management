import {isNull} from 'lodash'
import {companiesApi} from '../../api'
import {GET_COMPANIES, SELECT_COMPANY} from '../constants/company'
import {getMessagesCount} from './auth'
import {setCompanyUi} from './companyUi'
import {setGlobalParams} from './user'
import {SIGNUP,} from "../../constants/navigation";

export function getCompanies() {
    return dispatch => {
        return dispatch({
            type: GET_COMPANIES.START,
            async: companiesApi.get(),
        })
    }
}

export function selectCompany(companyId = null, routeName = null) {
    return (dispatch, getState) => {
        const {user, companies, currentCompanyId, companyUi, globalParams} = getState()
        if (!companies.length || !user) {
            return
        }

        let newCompanyId = companyId || currentCompanyId || null

        if (!newCompanyId) {
            newCompanyId = companies[0].companyId

            if (user.hasOwnProperty('mainCompanyId') && !isNull(user.mainCompanyId)) {
                const company = companies.find(c => c.companyId === user.mainCompanyId)
                if (company) {
                    newCompanyId = company.companyId
                }
            }
        }

        dispatch({
            type: SELECT_COMPANY,
            payload: newCompanyId,
        })

        const selected = companies.find(c => c.companyId === newCompanyId) || {}
        if (routeName !== SIGNUP) {
            const hasMetzalem = Array.isArray(selected.privs) && selected.privs.includes('METZALEM')
            const hasKsafim = Array.isArray(selected.privs) && selected.privs.includes('KSAFIM')
            const computedOcrPilot = hasMetzalem && !hasKsafim ? 1 : (hasMetzalem && hasKsafim ? 2 : null)
            const computedIsLight = selected && selected.biziboxType === 'regular'
            const nextCompanyUi = {
                ...companyUi,
                currentCompanySelected: selected.agreementPopup ? {
                    ...selected,
                    METZALEM: computedOcrPilot
                } : {...selected},
                ocrPilot: (companyUi.ocrPilot === 3) ? 3 : computedOcrPilot,
                budgetExpiredDays: selected.budgetExpiredDays || false,
                budgetPopUpType: selected.budgetPopUpType || false,
                biziboxTrialExpired: (selected.biziboxTrialExpired !== undefined && selected.biziboxTrialExpired !== null) ? selected.biziboxTrialExpired : false,
                trialBlocked: !!selected.trialBlocked,
                biziboxDowngradeDate: selected.biziboxDowngradeDate !== null,
                oneAccount: selected.oneAccount || null,
                isLight: computedIsLight,
            }
            const prevUi = companyUi || {}
            const shallowChanged = (
                prevUi.ocrPilot !== nextCompanyUi.ocrPilot ||
                prevUi.isLight !== nextCompanyUi.isLight ||
                prevUi.budgetExpiredDays !== nextCompanyUi.budgetExpiredDays ||
                prevUi.budgetPopUpType !== nextCompanyUi.budgetPopUpType ||
                prevUi.biziboxTrialExpired !== nextCompanyUi.biziboxTrialExpired ||
                prevUi.trialBlocked !== nextCompanyUi.trialBlocked ||
                prevUi.biziboxDowngradeDate !== nextCompanyUi.biziboxDowngradeDate ||
                prevUi.oneAccount !== nextCompanyUi.oneAccount ||
                ((prevUi.currentCompanySelected && prevUi.currentCompanySelected.companyId) !== (nextCompanyUi.currentCompanySelected && nextCompanyUi.currentCompanySelected.companyId))
            )
            if (shallowChanged) {
                dispatch(setCompanyUi(nextCompanyUi))
            }
            dispatch(setGlobalParams({
                ...globalParams,
                currentCompanySelected: nextCompanyUi.currentCompanySelected,
                ocrPilot: nextCompanyUi.ocrPilot,
            }))
        }
        return dispatch(getMessagesCount(newCompanyId))
    }
}
