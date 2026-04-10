import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {Fragment, PureComponent} from 'react'
import AppTimezone from '../../utils/appTimezone'
import styles from './AccountAlertStyles'
import {colors, fonts} from '../../styles/vars'
import {Icon} from '@rneui/base'
import {getStatusTokenTypeApi} from '../../api'
import BankTokenService from '../../services/BankTokenService'
import {BANK_TOKEN_STATUS} from '../../constants/bank'
import CustomIcon from '../../components/Icons/Fontello'
import UpdateTokenModal
    from '../../screens/SettingsScreen/components/BaseTokenTab/components/AddTokenModal/UpdateTokenModal'
import {getCurrencyChar, sp} from '../../utils/func'
import {connect} from 'react-redux'


const __inlineStyles = StyleSheet.create({
    s8cq387: {
        flexDirection: 'column',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1idxzdp: {
        width: 200,
        height: 6,
        backgroundColor: 'powderblue',
        marginTop: 10,
        marginBottom: 5,
    },


    s1qc63bn: {
        height: 6,
        backgroundColor: 'steelblue',
    },
    s8iwcmb: {
        alignItems: 'center',
        flexDirection: 'row-reverse',
    },
    s1nswvhk: {
        width: 18,
        height: 18,
        marginHorizontal: 10,
    },
    s6gt9t1: {marginHorizontal: 10,},
    s143av34: {
        alignItems: 'center',
        flexDirection: 'row-reverse',
        alignSelf: 'center',
        justifyContent: 'center',
        alignContent: 'center',
    },
    serxiv2: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    s1pnl2gz: {
        width: 17,
        height: 19,
    },
    s1ufwln7: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row-reverse',
    },
    shyv0bj: {
        width: 18,
        height: 18,
        marginHorizontal: 2,
    },
    s11pvicu: {
        flexDirection: 'row-reverse',
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sstwvpr: {flex: 95,},
    s4po7hg: {
        alignItems: 'flex-end',
        flex: 5,
    }
});

export class AccountAlertOverview extends PureComponent {
    intervalId = null

    constructor(props) {
        super(props)
        this.state = {
            currentToken: null,
            updateTokenModalIsOpen: false,
            newTokenStatus: null,
            statusToken: null,
        }

        if (!(this.props.companyUi && this.props.companyUi.isLight) && props.selectedAccounts &&
            props.selectedAccounts.length === 1 && props.selectedAccounts[0] &&
            props.selectedAccounts[0].companyId &&
            props.selectedAccounts[0].nonUpdateDays > 0 &&
            props.selectedAccounts[0].alertStatus === null) {
            clearInterval(this.intervalId)
            this.getStatus(props.selectedAccounts[0].companyId,
                props.selectedAccounts[0].token)
        }
    }
    componentWillUnmount() {
        if (this.intervalId) clearInterval(this.intervalId);
    }

    componentDidUpdate(prevProps) {
        const prevSelected = prevProps.selectedAccounts;
        const nextSelected = this.props.selectedAccounts;

        const prevFirst = prevSelected && prevSelected.length ? prevSelected[0] : null;
        const nextFirst = nextSelected && nextSelected.length ? nextSelected[0] : null;

        if (
            !(this.props.companyUi && this.props.companyUi.isLight) &&
            prevFirst &&
            Array.isArray(nextSelected) &&
            nextSelected.length === 1 &&
            nextFirst &&
            nextFirst.companyId &&
            prevFirst.companyAccountId !== nextFirst.companyAccountId
        ) {
            if (nextFirst.nonUpdateDays > 0 && nextFirst.alertStatus === null) {
                if (this.intervalId) clearInterval(this.intervalId);
                this.getStatus(nextFirst.companyId, nextFirst.token);
            }
        }
    }
    get getStatusView() {
        const {
            statusToken,
        } = this.state
        const {selectedAccounts} = this.props

        if ([
            BANK_TOKEN_STATUS.BANK_TRANS_LOAD,
            BANK_TOKEN_STATUS.CREDIT_CARD_LOAD,
            BANK_TOKEN_STATUS.CHECKS_LOAD,
            BANK_TOKEN_STATUS.DEPOSIT_LOAD,
            BANK_TOKEN_STATUS.LOAN_LOAD,
            BANK_TOKEN_STATUS.STANDING_ORDERS_LOAD,
            BANK_TOKEN_STATUS.FOREIGN_TRANS_LOAD,
            BANK_TOKEN_STATUS.NEW,
            BANK_TOKEN_STATUS.IN_PROGRESS,
            BANK_TOKEN_STATUS.ALMOST_DONE,
        ].includes(statusToken)) {
            let percentage = '0%'
            if (statusToken === BANK_TOKEN_STATUS.BANK_TRANS_LOAD) {
                percentage = '20%'
            } else if (statusToken === BANK_TOKEN_STATUS.CREDIT_CARD_LOAD) {
                percentage = '30%'
            } else if (statusToken === BANK_TOKEN_STATUS.CHECKS_LOAD) {
                percentage = '40%'
            } else if (statusToken === BANK_TOKEN_STATUS.DEPOSIT_LOAD) {
                percentage = '50%'
            } else if (statusToken === BANK_TOKEN_STATUS.LOAN_LOAD) {
                percentage = '60%'
            } else if (statusToken === BANK_TOKEN_STATUS.STANDING_ORDERS_LOAD) {
                percentage = '70%'
            } else if (statusToken === BANK_TOKEN_STATUS.FOREIGN_TRANS_LOAD) {
                percentage = '80%'
            } else if (statusToken === BANK_TOKEN_STATUS.ALMOST_DONE) {
                percentage = '100%'
            } else if (statusToken === BANK_TOKEN_STATUS.NEW || statusToken ===
                BANK_TOKEN_STATUS.IN_PROGRESS) {
                percentage = '10%'
            }
            return (
                <View style={__inlineStyles.s8cq387}>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {(statusToken === BANK_TOKEN_STATUS.NEW || statusToken ===
                            BANK_TOKEN_STATUS.IN_PROGRESS)
                            ? 'מאמת פרטי זיהוי'
                            : 'מושך נתונים מהבנק'}
                    </Text>
                    <View
                        style={__inlineStyles.s1idxzdp}>
                        <View style={[__inlineStyles.s1qc63bn, {width: percentage,}]}/>
                    </View>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {percentage}
                    </Text>
                </View>
            )
        } else if (statusToken === BANK_TOKEN_STATUS.SUSPENDED) {
            return (
                <View style={__inlineStyles.s8iwcmb}>
                    <Image
                        style={[
                            styles.imgIcon,
                            {
                                width: 16,
                                height: 16,
                                marginHorizontal: 10,
                            }]}
                        source={require('../../../assets/frozen.png')}
                    />
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {'החשבון מוקפא לבקשתכם'}
                    </Text>
                </View>
            )
        } else if (statusToken === BANK_TOKEN_STATUS.TECHNICAL_PROBLEM) {
            return (
                <View style={__inlineStyles.s8iwcmb}>
                    <Image style={__inlineStyles.s1nswvhk}
                           source={require('../../../assets/b.png')}/>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {'התעוררה תקלה טכנית. אנחנו עובדים על פיתרון'}
                    </Text>
                </View>
            )
        } else if ([
            BANK_TOKEN_STATUS.AGREEMENT_REQUIRED,
        ].includes(statusToken)) {
            return (
                <View style={__inlineStyles.s8iwcmb}>
                    <Image
                        style={[
                            styles.imgIcon,
                            {
                                width: 16,
                                height: 22,
                                marginHorizontal: 10,
                            }]}
                        source={require('../../../assets/paper.png')}
                    />
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {'נדרש אישור הסכם שירות'}
                    </Text>
                </View>
            )
        } else if (statusToken ===
            BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS) {
            return (
                <View style={__inlineStyles.s8iwcmb}>
                    <View style={__inlineStyles.s6gt9t1}>
                        <CustomIcon name="exclamation-triangle" size={18}
                                    color={colors.red2}/>
                    </View>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                    }}>
                        {'סיסמה שגויה אנא פנה למנהל המערכת'}
                    </Text>
                </View>
            )
        } else if ([
            BANK_TOKEN_STATUS.INVALID_PASSWORD,
            BANK_TOKEN_STATUS.BLOCKED,
            BANK_TOKEN_STATUS.PASSWORD_EXPIRED,
            BANK_TOKEN_STATUS.PASSWORD_ABOUT_TO_EXPIRED,
        ].includes(statusToken)) {
            let hasBtnUpdate = true
            if (this.state.newTokenStatus.hasPrivs === false || statusToken ===
                BANK_TOKEN_STATUS.PASSWORD_ABOUT_TO_EXPIRED) {
                hasBtnUpdate = false
            }
            return (
                <TouchableOpacity
                    activeOpacity={(hasBtnUpdate) ? 0.2 : 1}
                    onPress={(hasBtnUpdate) ? this.handleOpenUpdateTokenModal(
                        selectedAccounts[0]) : null}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(29),
                        textAlign: 'center',
                        lineHeight: 29.5,
                    }}>
                        הנתונים לא מעודכנים
                    </Text>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                        lineHeight: 20,
                    }}>
                        {'עדכון אחרון לפני'} {AppTimezone.moment()
                        .diff(selectedAccounts[0].balanceLastUpdatedDate,
                            'days')} {'ימים'}
                    </Text>
                    {(hasBtnUpdate) && (
                        <View style={__inlineStyles.s143av34}>
                            <Text style={{
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: sp(16),
                                fontFamily: fonts.semiBold,
                                color: colors.blue32,
                            }}>עדכון</Text>
                            <Icon name="chevron-left" size={22}
                                  color={colors.blue32}/>
                        </View>
                    )}
                </TouchableOpacity>
            )
        }
    }

    get text() {
        const {
            accountExceeded,
            accountExceptionExpected,
            accountNicknameAccountException,
            xAccountsExceeded,
            expectedDateExceeded,
            expectedXExceeded,
            selectedDeviantAccounts,
            accounts,
            isSelectedNotUpdatedAccounts,
            selectedAccounts,
            hasHeaderAlert,
            selectedHarigaDatetAccounts,
        } = this.props
        const {
            statusToken,
        } = this.state
        if (this.props.companyUi && this.props.companyUi.isLight) {
            return (
                <View>
                    <Text style={{
                        color: '#0f3860',
                        fontFamily: fonts.regular,
                        fontSize: sp(18),
                        textAlign: 'center',
                        lineHeight: 20,
                    }}>
                        מצב החשבונות להיום בבוקר
                    </Text>
                    {isSelectedNotUpdatedAccounts && (<Fragment>
                        <Text style={{
                            color: '#ef3636',
                            fontFamily: fonts.bold,
                            fontSize: sp(29),
                            textAlign: 'center',
                            lineHeight: 29.5,
                        }}>
                            הנתונים לא מעודכנים
                        </Text>
                        <Text style={{
                            color: '#0f3860',
                            fontFamily: fonts.regular,
                            fontSize: sp(18),
                            textAlign: 'center',
                            lineHeight: 20,
                        }}>
                            {'עדכון אחרון לפני'} {AppTimezone.moment()
                            .diff(selectedAccounts[0].balanceLastUpdatedDate,
                                'days')} {'ימים'}
                        </Text>
                    </Fragment>)}
                    {!isSelectedNotUpdatedAccounts && accountExceptionExpected &&
                        (<Fragment>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(21),
                                textAlign: 'center',
                            }}>
                                {'החשבון בחריגה'}
                            </Text>
                        </Fragment>)}
                    {accountNicknameAccountException && (<Fragment>
                        <Text style={{
                            color: '#ef3636',
                            fontFamily: fonts.bold,
                            fontSize: sp(21),
                            textAlign: 'center',
                            textDecorationLine: 'underline',
                            textDecorationStyle: 'solid',
                            textDecorationColor: '#ef3636',
                        }}>
                            {'חשבון'} {(accountNicknameAccountException)
                            ? selectedDeviantAccounts[0].accountNickname
                            : ''} ({getCurrencyChar(
                            selectedDeviantAccounts[0].currency)}) {'בחריגה'}
                        </Text>
                    </Fragment>)}
                    {xAccountsExceeded && (<Fragment>
                        <TouchableOpacity
                            onPress={this.handleToggleDetails}>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(21),
                                textAlign: 'center',
                                textDecorationLine: 'underline',
                                textDecorationStyle: 'solid',
                                textDecorationColor: '#ef3636',
                            }}>
                                {selectedDeviantAccounts.length} {'חשבונות בחריגה'}
                            </Text>
                        </TouchableOpacity>
                    </Fragment>)}

                    {!isSelectedNotUpdatedAccounts &&
                        !accountNicknameAccountException && !xAccountsExceeded &&
                        !accountExceptionExpected && (
                            <Fragment>
                                <Text style={{
                                    color: '#229f88',
                                    fontFamily: fonts.bold,
                                    fontSize: sp(29),
                                    textAlign: 'center',
                                    lineHeight: 29.5,
                                }}>
                                    לא קיימת חריגה
                                </Text>
                            </Fragment>)}
                </View>
            )
        } else {
            const expectedDateExceededAcc = (selectedHarigaDatetAccounts) ||
                null
            if (selectedAccounts.length === 1) {
                if (selectedAccounts[0].nonUpdateDays > 0) {
                    const alertStatus = selectedAccounts[0].alertStatus
                    if (alertStatus === 'Not found in bank website') {
                        return (
                            <View style={__inlineStyles.serxiv2}>
                                <Text style={{
                                    color: '#0f3860',
                                    fontFamily: fonts.regular,
                                    fontSize: sp(18),
                                    textAlign: 'center',
                                    marginRight: 4,
                                }}>
                                    {'אין הרשאה לחשבון באתר הבנק'}
                                </Text>
                                <Image style={__inlineStyles.s1pnl2gz}
                                       resizeMode="contain"
                                       source={require(
                                           '../../../assets/alertStatusNotFound.png')}/>
                            </View>
                        )
                    } else if (alertStatus === 'Error itrot sequence') {
                        return (
                            <View style={__inlineStyles.s1ufwln7}>
                                <Image resizeMode="contain"
                                       style={__inlineStyles.shyv0bj}
                                       source={require(
                                           '../../../assets/b.png')}/>
                                <Text style={{
                                    color: '#0f3860',
                                    fontFamily: fonts.regular,
                                    fontSize: sp(18),
                                    textAlign: 'center',
                                }}>
                                    {'התעוררה תקלה טכנית. אנחנו עובדים על פיתרון'}
                                </Text>
                            </View>
                        )
                    } else if (alertStatus === null && statusToken === null) {
                        return null
                    } else if (alertStatus === null && statusToken !==
                        BANK_TOKEN_STATUS.VALID) {
                        return this.getStatusView
                    }
                }
                if (isSelectedNotUpdatedAccounts) {
                    return (
                        <View>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(29),
                                textAlign: 'center',
                                lineHeight: 29.5,
                            }}>
                                הנתונים לא מעודכנים
                            </Text>
                            <Text style={{
                                color: '#0f3860',
                                fontFamily: fonts.regular,
                                fontSize: sp(18),
                                textAlign: 'center',
                                lineHeight: 20,
                            }}>
                                {'עדכון אחרון לפני'} {AppTimezone.moment()
                                .diff(selectedAccounts[0].balanceLastUpdatedDate,
                                    'days')} {'ימים'}
                            </Text>
                        </View>
                    )
                }
                if (accountExceptionExpected) {
                    return (
                        <View>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(21),
                                textAlign: 'center',
                            }}>
                                {'החשבון בחריגה'}
                            </Text>
                        </View>
                    )
                }
                if (accountExceeded) {
                    return (
                        <View>
                            <Text style={{
                                color: '#0f3860',
                                fontFamily: fonts.regular,
                                fontSize: sp(18),
                                textAlign: 'center',
                                lineHeight: 20,
                            }}>
                                מצב התזרים לחודש הקרוב
                            </Text>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(29),
                                textAlign: 'center',
                                lineHeight: 29.5,
                            }}>
                                {'צפויה חריגה מתאריך'} {AppTimezone.moment(
                                expectedDateExceededAcc[0].harigaDate)
                                .format('DD/MM/YY')}
                            </Text>
                        </View>
                    )
                }
                if (!hasHeaderAlert) {
                    return (
                        <View>
                            <Text style={{
                                color: '#0f3860',
                                fontFamily: fonts.regular,
                                fontSize: sp(18),
                                textAlign: 'center',
                                lineHeight: 20,
                            }}>
                                מצב התזרים לחודש הקרוב
                            </Text>
                            <Text style={{
                                color: '#229f88',
                                fontFamily: fonts.bold,
                                fontSize: sp(29),
                                textAlign: 'center',
                                lineHeight: 29.5,
                            }}>
                                לא צפויה חריגה
                            </Text>
                        </View>
                    )
                }
            } else {
                if (accountNicknameAccountException) {
                    return (<View>
                        <TouchableOpacity
                            style={__inlineStyles.s11pvicu}
                            onPress={this.handleSelectAccount}>
                            <Text style={{
                                color: '#ef3636',
                                fontFamily: fonts.bold,
                                fontSize: sp(21),
                                textAlign: 'center',
                                textDecorationLine: 'underline',
                                textDecorationStyle: 'solid',
                                textDecorationColor: '#ef3636',
                            }}>
                                {'חשבון'} {(accountNicknameAccountException)
                                ? selectedDeviantAccounts[0].accountNickname
                                : ''} {'בחריגה'}
                            </Text>
                            <Icon name="chevron-left" size={24}
                                  color={colors.blue32}/>
                        </TouchableOpacity>
                    </View>)
                } else if (xAccountsExceeded) {
                    return (
                        <View>
                            <TouchableOpacity
                                onPress={this.handleToggleDetails}>
                                <Text style={{
                                    color: '#ef3636',
                                    fontFamily: fonts.bold,
                                    fontSize: sp(21),
                                    textAlign: 'center',
                                    textDecorationLine: 'underline',
                                    textDecorationStyle: 'solid',
                                    textDecorationColor: '#ef3636',
                                }}>
                                    {selectedDeviantAccounts.length} {'חשבונות בחריגה'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )
                } else if (expectedXExceeded) {
                    return (
                        <View>
                            <TouchableOpacity
                                onPress={this.handleToggleDetails}>
                                <Text style={{
                                    color: '#0f3860',
                                    fontFamily: fonts.regular,
                                    fontSize: sp(18),
                                    textAlign: 'center',
                                    lineHeight: 20,
                                }}>
                                    מצב התזרים לחודש הקרוב
                                </Text>
                                <Text style={{
                                    color: '#ef3636',
                                    fontFamily: fonts.bold,
                                    fontSize: sp(29),
                                    textAlign: 'center',
                                    lineHeight: 29.5,
                                    textDecorationLine: 'underline',
                                    textDecorationStyle: 'solid',
                                    textDecorationColor: '#ef3636',
                                }}>
                                    {'צפויה חריגה ל-'} {(expectedDateExceededAcc)
                                    ? expectedDateExceededAcc.length
                                    : ''} {'חשבונות'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )
                } else if (expectedDateExceeded) {
                    return (
                        <View>
                            <TouchableOpacity
                                style={__inlineStyles.s1ufwln7}
                                onPress={this.handleSelectAccount}>
                                <View style={__inlineStyles.sstwvpr}>
                                    <Text style={{
                                        color: '#0f3860',
                                        fontFamily: fonts.regular,
                                        fontSize: sp(18),
                                        textAlign: 'center',
                                        lineHeight: 20,
                                    }}>
                                        מצב התזרים לחודש הקרוב
                                    </Text>
                                    <Text style={{
                                        color: '#ef3636',
                                        fontFamily: fonts.bold,
                                        fontSize: sp(21),
                                        textAlign: 'center',
                                        lineHeight: 21.5,
                                    }}>
                                        {'צפויה חריגה '}
                                    </Text>
                                    <Text style={{
                                        color: '#ef3636',
                                        fontFamily: fonts.bold,
                                        fontSize: sp(21),
                                        textAlign: 'center',
                                        lineHeight: 21.5,
                                    }}>
                                        {'ב'}{accounts
                                        ? accounts.find(d => d.companyAccountId === expectedDateExceededAcc[0].accountUuid)?.accountNickname
                                        : ''} {'מ-'} {AppTimezone.moment(
                                        expectedDateExceededAcc[0].harigaDate)
                                        .format('DD/MM/YY')}
                                    </Text>
                                </View>
                                <View style={__inlineStyles.s4po7hg}>
                                    <Icon name="chevron-left" size={28}
                                          color={colors.blue32}/>
                                </View>
                            </TouchableOpacity>
                        </View>
                    )
                } else if (!hasHeaderAlert) {
                    return (
                        <View>
                            <Text style={{
                                color: '#0f3860',
                                fontFamily: fonts.regular,
                                fontSize: sp(18),
                                textAlign: 'center',
                                lineHeight: 20,
                            }}>
                                מצב התזרים לחודש הקרוב
                            </Text>
                            <Text style={{
                                color: '#229f88',
                                fontFamily: fonts.bold,
                                fontSize: sp(29),
                                textAlign: 'center',
                                lineHeight: 29.5,
                            }}>
                                לא קיימת חריגה
                            </Text>
                        </View>
                    )
                }
            }
        }
    }



    getStatus = (companyId, token) => {
        if (!(this.props.companyUi && this.props.companyUi.isLight) && companyId) {
            return getStatusTokenTypeApi.post({
                body: {
                    companyId,
                    tokens: [token],
                },
            })
                .then(([newTokenStatus]) => {
                    const statusCode = BankTokenService.getTokenStatusCode(
                        newTokenStatus.tokenStatus)
                    this.setState({
                        newTokenStatus,
                        statusToken: statusCode,
                    })
                    this.props.setStatusToken([
                        BANK_TOKEN_STATUS.SUSPENDED,
                        BANK_TOKEN_STATUS.TECHNICAL_PROBLEM,
                        BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS,
                        BANK_TOKEN_STATUS.INVALID_PASSWORD,
                        BANK_TOKEN_STATUS.BLOCKED,
                        BANK_TOKEN_STATUS.PASSWORD_EXPIRED,
                        BANK_TOKEN_STATUS.PASSWORD_ABOUT_TO_EXPIRED,
                        BANK_TOKEN_STATUS.AGREEMENT_REQUIRED,
                    ].includes(statusCode))
                    if (statusCode !== BANK_TOKEN_STATUS.VALID) {
                        this.startPullingTokenStatus()
                    }
                })
                .catch(() => this.setState({inProgress: false}))
        }
    }

    startPullingTokenStatus = () => {
        this.intervalId = setInterval(() => {
            const {selectedAccounts} = this.props
            if (!(this.props.companyUi && this.props.companyUi.isLight) && selectedAccounts &&
                selectedAccounts.length && selectedAccounts[0].companyId) {
                return getStatusTokenTypeApi.post({
                    body: {
                        companyId: selectedAccounts[0].companyId,
                        tokens: [selectedAccounts[0].token],
                    },
                })
                    .then(([newTokenStatus]) => {
                        this.setState({newTokenStatus})
                        if (!newTokenStatus) {
                            return
                        }

                        const statusCode = BankTokenService.getTokenStatusCode(
                            newTokenStatus.tokenStatus)
                        this.setState({statusToken: statusCode})
                        this.props.setStatusToken([
                            BANK_TOKEN_STATUS.SUSPENDED,
                            BANK_TOKEN_STATUS.TECHNICAL_PROBLEM,
                            BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS,
                            BANK_TOKEN_STATUS.INVALID_PASSWORD,
                            BANK_TOKEN_STATUS.BLOCKED,
                            BANK_TOKEN_STATUS.PASSWORD_EXPIRED,
                            BANK_TOKEN_STATUS.PASSWORD_ABOUT_TO_EXPIRED,
                            BANK_TOKEN_STATUS.AGREEMENT_REQUIRED,
                        ].includes(statusCode))
                        if (BankTokenService.isTokenStatusProgressing(
                            newTokenStatus.tokenStatus)) {
                            return
                        }

                        if (statusCode === BANK_TOKEN_STATUS.INVALID_PASSWORD || [
                            BANK_TOKEN_STATUS.VALID,
                            BANK_TOKEN_STATUS.PASSWORD_ABOUT_TO_EXPIRED].includes(
                            statusCode)) {
                            this.stopPullingTokenStatus()
                        }
                    })
            } else {
                this.stopPullingTokenStatus()
            }
        }, 5000)
    }

    stopPullingTokenStatus = () => {
        clearInterval(this.intervalId)
    }

    handleSelectAccount = () => {
        const {
            onSelectAccount,
            selectedDeviantAccounts,
            selectedHarigaDatetAccounts,
            accountNicknameAccountException
        } = this.props
        const expectedDateExceededAcc = (selectedHarigaDatetAccounts) || null
        if (accountNicknameAccountException) {
            onSelectAccount(selectedDeviantAccounts[0].companyAccountId)
        } else {
            onSelectAccount(expectedDateExceededAcc[0].accountUuid)
        }
    }

    handleToggleDetails = () => this.props.onToggleAlertDetails()

    handleOpenUpdateTokenModal = (token) => () => {
        token.tokenNickname = token.accountNickname
        token.tokenStatus = this.state.statusToken
        token.websiteTargetTypeId = token.bankId
        token.screenPasswordUpdateCount = 0
        token.tokenTargetType = 'ACCOUNT'
        this.setState({
            currentToken: token,
            updateTokenModalIsOpen: true,
        })
    }

    handleCloseUpdateTokenModal = () => this.setState({
        currentToken: null,
        updateTokenModalIsOpen: false,
    })

    render() {
        const {
            currentToken,
            updateTokenModalIsOpen,
        } = this.state
        const {
            t,
            currentCompanyId,
        } = this.props

        return (
            <View style={styles.alertOuter}>

                {this.text}
                {updateTokenModalIsOpen && (
                    <UpdateTokenModal
                        navigation={this.props.navigation}
                        tokenType={'ACCOUNT'}
                        title={t('settings:bankAccountsTab:addBankAccount')}
                        token={currentToken}
                        companyId={currentCompanyId}
                        onClose={this.handleCloseUpdateTokenModal}
                    />
                )}
            </View>
        )
    }
}

export default connect(state => ({
    companyUi: state.companyUi,
}))(AccountAlertOverview)
