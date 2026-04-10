/* eslint-disable no-unused-vars */
/* eslint-disable no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import {
    Animated,
    BackHandler,
    Dimensions,
    Image,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Modal from '../../components/Modal/AppModal';
import {SafeAreaView, withSafeAreaInsets} from 'react-native-safe-area-context';
import React, {Fragment, PureComponent} from 'react'
import {setOpenedBottomSheet} from '../../redux/actions/user'
import {isEmpty, last} from 'lodash'
import AppTimezone from '../../utils/appTimezone'
import Loader from '../../components/Loader/Loader'
import AccountsModal from '../../components/AccountsModal/AccountsModal'
import CashFlowHeader from './components/CashFlowHeader'
import AccountAlertDetails from '../../components/AccountAlert/AccountAlertDetails'
import CashFlowCalendarModal from './components/CashFlowCalendarModal'
import DataList from './components/DataList'
import {
    combineStyles as cs,
    getBankTransIcon,
    getEmoji,
    getErrText,
    getFormattedValueArray,
    getTransCategoryIcon,
    goTo,
    goToBack,
    sp,
} from '../../utils/func'
import {getAccount, getAccountGroups} from '../../redux/selectors/account'
import {selectAccounts} from '../../redux/actions/account'
import EditRowModal from '../../components/EditRowModal/EditRowModal'
import {
    getCashFlowAggregateData,
    getCashFlowBalanceChartData,
    getCashFlowDetailsData,
    setCashFlowData,
} from '../../redux/actions/cashFlow'
import CheckTransSlider from './components/CheckTransSlider'
import {cashFlowAggregatedCalculateNigrarot, getCashFlowDetailsDataBySections,} from '../../redux/selectors/cashFlow'
import CategoriesModal from '../../components/CategoriesModal/CategoriesModal'
import {DEFAULT_PRIMARY_CURRENCY, SCREEN_MODES} from '../../constants/bank'
import {IS_IOS} from '../../constants/common'
import {
    accountCflCheckDetailsApi,
    accountCflDataUpdateApi,
    cashFlowDetailsDataApi,
    cashFlowUnionBankDetApi,
    createAccountCflTransTypeApi,
    getAccountCflTransTypeApi,
    getUnionDetApi,
    mutavCategoryUpdateApi,
    removeAccountCflTransTypeApi,
} from '../../api'
import {colors, fonts} from '../../styles/vars'
import {FloatingAction} from 'react-native-floating-action'
import styles from './CashFlowStyles'
import CreatePayment from './components/CreatePayment'
import Api from '../../api/Api'
import RemoveRowModal from './components/RemoveRowModal'
import {getAccountIdForSelection} from '../../utils/account'
import AlertsTrial from '../../components/AlertsTrial/AlertsTrial'
import commonStyles from '../../styles/styles'
import {getDaysBetweenTwoDates, getListOfDatesInterval,} from '../../utils/date'
import CustomIcon from '../../components/Icons/Fontello'
import {Icon} from '@rneui/base'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import AccountIcon from '../../components/AccountIcon/AccountIcon'
import {withTranslation} from 'react-i18next';
import {connect} from 'react-redux';
import {ActionSheet, ActionSheetItem} from '../../components/ActionSheet';
import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {exampleCompany} from '../../redux/constants/account'

import ModalWrap from "../../components/Modal/Modal";
import RotatedChartBlock from "../../components/CartesianChart/RotatedChartBlock";

const winWidth = Dimensions.get('window').width
const win = Dimensions.get('window')
const MAX_SHEET_RATIO = 0.9;
const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * MAX_SHEET_RATIO);

const Screen = {
    width: win.width,
    height: win.height - 75,
}
const ActionSheetItemsMemo = React.memo(({dataRow, deletedItems, editBtn, onItemPress}) => {
    const items = [];

    if (dataRow && deletedItems) {
        items.push(
            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text="עריכה"
                value="edit"
                icon={
                    <CustomIcon
                        name="pencil"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 2,
                            right: -25,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />,

            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text={'מחיקת תנועה זו בלבד'}
                value="deleteOnly"
                icon={
                    <CustomIcon
                        name="trash"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 3,
                            right: -21,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />,

            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text="מחיקת התנועה הקבועה כולה"
                value="deleteAll"
                icon={
                    <CustomIcon
                        name="trash"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 3,
                            right: -21,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />
        );
    } else if (dataRow && !deletedItems && editBtn) {
        items.push(
            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text="עריכה"
                value="edit"
                icon={
                    <CustomIcon
                        name="pencil"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 2,
                            right: -25,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />,

            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text={'מחיקה'}
                value="deleteOnly"
                icon={
                    <CustomIcon
                        name="trash"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 3,
                            right: -21,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />
        );
    } else if (dataRow && !deletedItems && !editBtn) {
        items.push(
            <ActionSheetItem
                style={{
                    alignItems: 'flex-end',
                    alignSelf: 'flex-end',
                    alignContent: 'flex-end',
                    justifyContent: 'flex-end',
                    flex: 1,
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                textStyle={{
                    color: '#022258',
                    textAlign: 'right',
                    fontSize: sp(18),
                    fontFamily: fonts.regular,
                }}
                showSelectedIcon={false}
                text={'מחיקה'}
                value="deleteOnly"
                icon={
                    <CustomIcon
                        name="trash"
                        size={18}
                        style={{
                            position: 'absolute',
                            top: 3,
                            right: -21,
                        }}
                        color={'#022258'}
                    />
                }
                onPress={onItemPress}
            />
        );
    }

    items.push(
        <ActionSheetItem
            style={{
                alignItems: 'flex-end',
                alignSelf: 'flex-end',
                alignContent: 'flex-end',
                justifyContent: 'flex-end',
                flex: 1,
                color: '#022258',
                textAlign: 'right',
                fontSize: sp(18),
                fontFamily: fonts.regular,
            }}
            textStyle={{
                color: '#022258',
                textAlign: 'right',
                fontSize: sp(18),
                fontFamily: fonts.regular,
            }}
            showSelectedIcon={false}
            text="ביטול"
            value="cancel"
            icon={
                <CustomIcon
                    name="times"
                    size={12}
                    style={{
                        position: 'absolute',
                        top: 6,
                        right: -21,
                    }}
                    color={'#022258'}
                />
            }
            onPress={onItemPress}
        />
    );

    return items;
}, (prevProps, nextProps) => {
    return (
        prevProps.dataRow === nextProps.dataRow &&
        prevProps.deletedItems === nextProps.deletedItems &&
        prevProps.editBtn === nextProps.editBtn &&
        prevProps.onItemPress === nextProps.onItemPress
    );
});

class CashFlowScreen extends PureComponent {
    constructor(props) {
        super(props)
        const moveToAggregate = props?.route?.params?.moveToAggregate
        const messageLink = props?.route?.params?.messageLink

        this.state = {
            categoriesModalIsOpen: false,
            modalGetUnionDet: false,
            inProgressSnap: false,
            currentOpenItemIndex: null,
            screenMode: moveToAggregate ? 'aggregate' : 'details',
            isDefDates: !messageLink,
            cashFlowAggregatedDataStateArr: null,
            selectedIndex: 0,
            changeScreenModeInProgress: false,
            cashFlowAggregatedDataState: null,
            itemUpdate: null,
            isReady: false,
            inProgress: false,
            isLayoutComplete: false,
            categoryItem: null,
            idxCategory: 0,
            inProgressDetails: false,
            details: null,
            updateTypePopup: false,
            error: null,
            // cashFlowDetailsData: props.cashFlowDetailsData,
            // if null then it is aggregated request
            currentSelectedAccountId: null,
            selectedAccountIds: [],
            selectedGroup: null,
            accountsModalIsOpen: false,
            calendarModalIsOpen: false,
            dateFromTimestamp: AppTimezone.moment().valueOf(),
            dateTillTimestamp: AppTimezone.moment().add(1, 'month').valueOf(),
            accountBalanceChartDataState: [],
            headerMaxHeight: 100,
            alertYPosition: 0,
            alertDetailsIsOpen: false,
            categories: [],
            categoriesArr: [],
            openModalCreatePayments: false,
            dataTypePayments: null,
            isHeaderChartSliderPanEnable: true,
            removeRowModalOpen: false,
            rowInfo: null,
            editRowModalOpen: false,
            refresh: false,
            scrollAnim: new Animated.Value(IS_IOS ? 0 : 0),
            bankTrans: {},
            queryStatus: {
                query: null,
            },
            payList: [],
            payListCopy: [],
            categoriesMatch: [],
            categoriesMatchCopy: [],
            categoriesMatchModal: false,
            isSearchOpen: !!messageLink,
            payListModal: false,
            showGraph: false,
            datesGraphList: [],
            bankTransGraphHova: [],
            bankTransGraphZchut: [],
            numberTickZchut: 2.5,
            numberTickHova: 2.5,
            yAxisSums: [],
            monthYear: [],
            isScreenSwitchState: false,
            dataRow: null,
            editDescModal: false,
            copyMainDesc: '',
            copyMainDescValid: true,
            graphContainerWidth: 0,
            graphContainerHeight: 0,
            contentH: 0
        }
        this.scrollY = new Animated.Value(IS_IOS ? -100 : 0)
        this.headerChartX = new Animated.ValueXY()
        this._deltaY = new Animated.Value(0)
        // this.props.dispatch(setOpenedBottomSheet(false))
    }

    get headerScrollDistance() {
        const {headerMaxHeight} = this.state
        const scrollDistance = headerMaxHeight
        return scrollDistance >= 0 ? scrollDistance : 0
    }

    get selectedAccounts() {
        const {accounts} = this.props
        const selectedAccountIds = this.accountIdsForRequest

        return accounts.filter(a => selectedAccountIds.includes(a.companyAccountId))
    }

    get selectedHarigaDatetAccounts() {
        const {
            cashFlowDetailsData,
        } = this.props
        const {cashFlowAggregatedDataState} = this.state
        return this.screenSwitchState
            ? ((cashFlowAggregatedDataState && cashFlowAggregatedDataState.length)
                ? cashFlowAggregatedDataState.filter(d => d.harigaDate !== null)
                : []) : ((cashFlowDetailsData && cashFlowDetailsData.harigaArray &&
                cashFlowDetailsData.harigaArray.length)
                ? cashFlowDetailsData.harigaArray.filter(d => d.harigaDate !== null)
                : [])
    }

    get selectedHarigaDatetAccountsAll() {
        const {accounts} = this.props
        const arrUuid = this.screenSwitchState
            ? this.selectedHarigaDatetAccounts.map(a => a.accountUuid)
            : this.selectedHarigaDatetAccounts.map(a => a.companyAccountId)
        return accounts.filter(a => arrUuid.includes(a.companyAccountId))
    }

    get selectedDeviantAccounts() {
        return this.selectedAccounts.filter(a => a.balanceUse < 0)
    }

    get selectedNotUpdatedAccounts() {
        return this.selectedAccounts.filter(a => a.nonUpdateDays > 0)
    }

    get isLoader() {
        const {isReady, inProgress} = this.state
        return !isReady || inProgress
    }

    get screenSwitchState() {
        return this.state.screenMode === SCREEN_MODES.aggregate
    }

    get hasHeaderAlert() {
        return this.selectedAccounts.length > 0

        // if (this.selectedAccounts.length === 1) {
        //   const harigaDate = this.screenSwitchState
        //     ? this.selectedHarigaDatetAccounts.find(d => d.accountUuid === this.selectedAccounts[0].companyAccountId)
        //     : this.selectedHarigaDatetAccounts.find(d => d.companyAccountId === this.selectedAccounts[0].companyAccountId)
        //   return !(!this.selectedNotUpdatedAccounts.length && !this.selectedDeviantAccounts.length && !harigaDate) || harigaDate === undefined
        // } else {
        //   return (this.selectedDeviantAccounts.length || this.selectedHarigaDatetAccounts.length || )
        // }
    }

    get headerAlertState() {
        const selectedAccounts = this.selectedAccounts
        const selectedDeviantAccounts = this.selectedDeviantAccounts
        const selectedNotUpdatedAccounts = this.selectedNotUpdatedAccounts

        return {
            selectedNotUpdatedAccounts: selectedNotUpdatedAccounts,
            screenSwitchState: this.screenSwitchState,
            selectedHarigaDatetAccounts: this.selectedHarigaDatetAccounts,
            selectedAccounts: selectedAccounts,
            isOneOfOne: selectedAccounts.length === 1 &&
                selectedDeviantAccounts.length === 1,
            isOneOfMultiple: selectedAccounts.length > 1 &&
                selectedDeviantAccounts.length === 1,
            isMoreThenOneOfMultiple: selectedAccounts.length > 1 &&
                selectedDeviantAccounts.length > 1,
            isOneOfOneNotUpdated: selectedAccounts.length === 1 &&
                selectedNotUpdatedAccounts.length === 1,
            isAccountNotUpdated: !!(selectedAccounts.length &&
                selectedNotUpdatedAccounts.length),
        }
    }

    get headerMinHeight() {
        const minHeight = this.screenSwitchState ? 75 : 35
        return minHeight
    }

    get accountIdsForRequest() {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        return currentSelectedAccountId
            ? [currentSelectedAccountId]
            : selectedAccountIds
    }

    get canChangeAccountsBySlider() {
        const {selectedAccountIds} = this.state
        return selectedAccountIds && selectedAccountIds.length > 1
    }

    get nextAccountIndex() {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        if (!this.canChangeAccountsBySlider) {
            return null
        }
        if (!currentSelectedAccountId) {
            return 1
        }

        const oldIndex = selectedAccountIds.findIndex(
            id => id === currentSelectedAccountId)
        const newIndex = oldIndex + 2
        const lastIndex = selectedAccountIds.length
        return newIndex <= lastIndex ? newIndex : 0
    }

    get previousAccountIndex() {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        if (!this.canChangeAccountsBySlider) {
            return null
        }
        if (!currentSelectedAccountId) {
            return selectedAccountIds.length
        }

        const newIndex = selectedAccountIds.findIndex(
            id => id === currentSelectedAccountId)
        const lastIndex = selectedAccountIds.length
        return newIndex >= 0 ? newIndex : lastIndex
    }

    get currentAccountIndex() {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        if (!this.canChangeAccountsBySlider || !currentSelectedAccountId) {
            return 0
        }
        return selectedAccountIds.findIndex(id => id === currentSelectedAccountId) +
            1
    }

    get hasNextAccount() {
        return this.nextAccountIndex !== null
    }

    get hasPreviousAccount() {
        return this.previousAccountIndex !== null
    }

    get hasDataFilter() {
        const {bankTrans} = this.state
        return !this.screenSwitchState &&
            (!bankTrans || (bankTrans && bankTrans.length === 0))
    }

    get actions() {
        return [
            {
                text: "הכנסה צפויה",
                icon: (
                    <Image
                        source={require('../../../assets/incomeCash.png')}
                        style={__inlineStyles.se88r4v}
                        resizeMode="contain"
                    />
                ),
                name: "expected_income",
                position: 1,
                color: "#ffffff",
                textBackground: "#ffffff",
                textColor: "#000000"
            },
            {
                text: "הוצאה צפויה",
                icon: (
                    <Image
                        source={require('../../../assets/expCash.png')}
                        style={__inlineStyles.se88r4v}
                        resizeMode="contain"
                    />
                ),
                name: "expected_expense",
                position: 2,
                color: "#ffffff",
                textBackground: "#ffffff",
                textColor: "#000000"
            },
            {
                text: "המלצה לתשלום",
                icon: (
                    <Image
                        source={require('../../../assets/recoIcon.png')}
                        style={__inlineStyles.sedjamn}
                        resizeMode="contain"
                    />
                ),
                name: "recommendation",
                position: 3,
                color: "#ffffff",
                textBackground: "#ffffff",
                textColor: "#000000"
            }
        ];
    }

    setDefaultScrollPosition = () => {
        const {scrollAnim} = this.state
        Animated.spring(
            scrollAnim,
            {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start()
    }

    handleGetOneAggregateDataPerDay = (date, expence, nigreret) => {
        const {currentCompanyId} = this.props

        return cashFlowDetailsDataApi.post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateFrom: (date === null) ? AppTimezone.moment().valueOf() : date,
                dateTill: (date === null) ? AppTimezone.moment().valueOf() : date,
                expence: -1,
            },
        })
    }

    selectDefaultAccounts = () => {
        const {selectedAccountIds, selectedGroup} = this.state
        const {accountGroups} = this.props

        if (!accountGroups || !Object.keys(accountGroups).length) {
            this.setState({
                inProgress: false,
                isReady: true,
                isLayoutComplete: true,
            })
            return;
        }

        const findIdsToSelect = (currency) => {
            const hasUpdatedAccount = accountGroups[currency].some(a => a._isUpdated)

            if (hasUpdatedAccount) {
                const selectedIds = accountGroups[currency].filter(a => a._isUpdated)
                    .map(a => a.companyAccountId)
                this.handleSelectAccounts(currency, selectedIds, () => {
                    setNext()
                })
            } else {
                const accountId = accountGroups[currency][0].companyAccountId
                this.setState({
                    ...getAccountIdForSelection(currency, accountId, selectedAccountIds, selectedGroup),
                }, () => {
                    let accountBalanceChartDataState = JSON.parse(
                        JSON.stringify(this.state.selectedAccountIds))
                    if (accountBalanceChartDataState.length > 1) {
                        accountBalanceChartDataState.unshift(null)
                    }
                    accountBalanceChartDataState = accountBalanceChartDataState.map(
                        (id) => {
                            let creditLimit
                            if (id === null) {
                                creditLimit = this.props.accounts.filter(
                                    a => this.state.selectedAccountIds.includes(
                                        a.companyAccountId)).reduce((memo, account) => {
                                    return memo + account.creditLimit
                                }, 0)
                            } else {
                                creditLimit = this.props.accounts.filter(
                                    a => this.state.selectedAccountIds.includes(
                                        a.companyAccountId))
                                    .find(a => a.companyAccountId === id).creditLimit
                            }

                            return {
                                creditLimit: creditLimit,
                                companyAccountId: id,
                                accountBalanceChartData: null,
                            }
                        })

                    this.setState({
                        accountBalanceChartDataState,
                        currentSelectedAccountId: this.state.selectedAccountIds.length > 1
                            ? null
                            : this.state.selectedAccountIds[0],
                    }, setNext)
                })
            }

            const setNext = () => {
                this.setState({
                    dateFromTimestamp: this.selectedAccounts.length > 0
                        ? AppTimezone.moment(this.selectedAccounts[0].balanceLastUpdatedDate)
                            .valueOf()
                        : AppTimezone.moment().valueOf(),
                    dateTillTimestamp: this.selectedAccounts.length > 0
                        ? AppTimezone.moment(this.selectedAccounts[0].balanceLastUpdatedDate)
                            .add(30, 'day')
                            .valueOf()
                        : AppTimezone.moment().add(1, 'month').valueOf(),
                }, () => {
                    this.getScreenData()
                })
            }
        }

        if (accountGroups.hasOwnProperty(DEFAULT_PRIMARY_CURRENCY)) {
            findIdsToSelect(DEFAULT_PRIMARY_CURRENCY)
            return
        }
        findIdsToSelect(Object.keys(accountGroups)[0])
    }

    getScreenData = (isLoader = true, isSwitchAccount = false, isReload = false) => {
        const {currentSelectedAccountId, categoriesArr} = this.state
        const objParamas = this.props?.route?.params?.objParamas
        const messageLink = this.props?.route?.params?.messageLink

        this.setState({inProgress: true})

        if (isSwitchAccount) {
            this.setState({switchAccountInProgress: true})
        }
        this.setDefaultScrollPosition()
        // const currentSelectedAccountIdThis = this.state.accountBalanceChartDataState.find(a => a.companyAccountId === currentSelectedAccountId)

        // let tasks
        // if (!isSwitchAccount) {
        //   const getScreenDataReq = this.props.screenMode !== SCREEN_MODES.details ? this.getDetailsData() : this.getAggregateData()
        //   tasks = [getScreenDataReq]
        //
        //   if (!currentSelectedAccountIdThis || (currentSelectedAccountIdThis && !currentSelectedAccountIdThis.accountBalanceChartData)) {
        //     tasks.push(this.getChartData())
        //   }
        // } else if (!currentSelectedAccountIdThis || (currentSelectedAccountIdThis && currentSelectedAccountIdThis.accountBalanceChartData === null)) {
        //   tasks = [this.getChartData()]
        // }
        //
        // if (tasks === undefined) tasks = []
        const getScreenDataReq = this.state.screenMode === SCREEN_MODES.details
            ? this.getDetailsData()
            : this.getAggregateData()
        // //console.log(this.state.currentSelectedAccountId)
        return Promise.all([getScreenDataReq, this.getChartData()])
            .then((data) => {
                const {accountBalanceChartData} = this.props
                let accountBalanceChartDataCopy = Object.assign({},
                    accountBalanceChartData)
                const accountBalanceChartDataCopyState = JSON.parse(
                    JSON.stringify(this.state.accountBalanceChartDataState))
                if (accountBalanceChartDataCopy && accountBalanceChartDataCopy.data ===
                    null) {
                    accountBalanceChartDataCopy = {}
                }

                let obj = {}
                if (this.state.accountBalanceChartDataState.find(
                        a => a.companyAccountId === currentSelectedAccountId) &&
                    this.state.accountBalanceChartDataState.find(
                        a => a.companyAccountId ===
                            currentSelectedAccountId).accountBalanceChartData === null) {
                    if (accountBalanceChartDataCopyState) {
                        const idxAccountBalanceChartData = accountBalanceChartDataCopyState.findIndex(
                            a => a.companyAccountId === currentSelectedAccountId)
                        accountBalanceChartDataCopyState[idxAccountBalanceChartData].accountBalanceChartData = accountBalanceChartDataCopy
                        obj.accountBalanceChartDataState = accountBalanceChartDataCopyState
                    }
                }

                let cashFlowAggregatedDataState = null
                let cashFlowAggregatedDataStateArr = null
                if (this.state.screenMode !== SCREEN_MODES.details) {
                    cashFlowAggregatedDataState = data[0].filter(
                        d => (this.selectedAccounts.length > 1
                            ? (d.accountUuid === null)
                            : (d.accountUuid !== null)))
                    if (cashFlowAggregatedDataState.length) {
                        const balanceLastUpdatedDate = this.selectedAccounts[0].balanceLastUpdatedDate
                        cashFlowAggregatedDataStateArr = []
                        const past = cashFlowAggregatedDataState[0].accountTransactions.filter(
                            (item) => item.transDate !== null && item.transDate <
                                balanceLastUpdatedDate)
                        if (past.length) {
                            cashFlowAggregatedDataStateArr.push({
                                title: 'תנועות עבר',
                                data: past,
                            })
                        }
                        const nigreret = cashFlowAggregatedDataState[0].accountTransactions.filter(
                            (item) => item.transDate === null)
                        if (nigreret.length) {
                            cashFlowAggregatedDataStateArr.push({
                                title: 'תנועות נגררות',
                                data: nigreret,
                            })
                        }
                        const future = cashFlowAggregatedDataState[0].accountTransactions.filter(
                            (item) => item.transDate !== null && item.transDate >=
                                balanceLastUpdatedDate)
                        if (future.length) {
                            cashFlowAggregatedDataStateArr.push({
                                title: 'תנועות עתידיות (צפויות)',
                                data: future,
                            })
                        }
                    }
                }
                this.headerChartX = new Animated.ValueXY()
                let categoriesMatch = []
                let payList = []

                if (this.state.screenMode === SCREEN_MODES.details) {
                    if (data && data[0] && data[0].cashFlowDetails) {
                        data[0].cashFlowDetails.forEach((trns, idx) => {
                            trns.data.forEach((trns1, idx1) => {
                                trns1.transType = this.state.categories.find(
                                    ctt => ctt.transTypeId === trns1.transTypeId)
                                if (trns1.transType === undefined) {
                                    trns1.transType = this.state.categories[0]
                                }
                            })
                        })
                    }
                    if (this.selectedAccounts.length > 0) {
                        const balanceLastUpdatedDate = AppTimezone.moment(
                            this.selectedAccounts[0].balanceLastUpdatedDate)
                            .format('DD/MM/YY')
                        if (balanceLastUpdatedDate) {
                            if (data[0].cashFlowDetails) {
                                const balanceLastUpdatedDateIdx = data[0].cashFlowDetails.findIndex(
                                    (item) => item.title === balanceLastUpdatedDate)
                                const balanceLastUpdatedDateArr = data[0].cashFlowDetails.filter(
                                    (item) => item.title === balanceLastUpdatedDate)
                                if (balanceLastUpdatedDateArr.length > 0) {
                                    const nigreretFalse = balanceLastUpdatedDateArr[0].data.filter(
                                        (item) => item.nigreret === false)
                                    const nigreretTrue = balanceLastUpdatedDateArr[0].data.filter(
                                        (item) => item.nigreret === true)
                                    if (nigreretTrue.length > 0 && nigreretFalse.length > 0) {
                                        data[0].cashFlowDetails[balanceLastUpdatedDateIdx].data = nigreretTrue
                                        if (nigreretFalse.length > 0) {
                                            data[0].cashFlowDetails.splice(
                                                balanceLastUpdatedDateIdx + 1, 0, {
                                                    data: nigreretFalse,
                                                    first: false,
                                                    title: balanceLastUpdatedDateArr[0].title,
                                                })
                                        }
                                    }
                                }
                            }
                        }
                    }
                    let allRows = []
                    if (data && data[0] && data[0].cashFlowDetails) {
                        data[0].cashFlowDetails.forEach((section, idx) => {
                            allRows = allRows.concat(section.data)
                        })
                    }
                    payList = Array.from(new Set(allRows.map(s => s.paymentDesc)))
                        .map(id => {
                            return {
                                id: id,
                                press: !!(messageLink && id === 'Checks'),
                            }
                        })
                    if (messageLink) {
                        delete this.props?.route?.params?.messageLink
                    }
                    categoriesMatch = Array.from(new Set(allRows.map(s => s.transTypeId)))
                        .map(id => {
                            let obj1 = categoriesArr.find((cat) => cat.transTypeId === id)
                            if (!obj1) {
                                const row = allRows.find((it) => it.transTypeId === id)
                                obj1 = {
                                    iconType: row.iconType,
                                    transTypeId: id,
                                    transTypeName: row.transTypeName,
                                }
                            }
                            return Object.assign(obj1, {
                                press: false,
                            })
                        })
                }

                if (objParamas) {
                    this.setState(Object.assign(obj, {
                        openModalCreatePayments: true,
                        dataTypePayments: objParamas.receiptTypeId,
                        cashFlowAggregatedDataStateArr,
                        cashFlowAggregatedDataState,
                        inProgress: !this.screenSwitchState,
                        isLayoutComplete: this.screenSwitchState
                            ? true
                            : this.state.isLayoutComplete,
                        isHeaderChartSliderPanEnable: true,
                        switchAccountInProgress: false,
                        categoriesMatch,
                        payList,
                        categoriesMatchCopy: categoriesMatch,
                        payListCopy: payList,
                    }), () => {
                        if (!this.screenSwitchState) {
                            this.filtersAll(messageLink)
                        }
                    })
                } else {
                    this.setState(Object.assign(obj, {
                        categoriesMatch,
                        payList,
                        categoriesMatchCopy: categoriesMatch,
                        payListCopy: payList,
                        cashFlowAggregatedDataStateArr,
                        inProgress: !this.screenSwitchState,
                        isLayoutComplete: this.screenSwitchState
                            ? true
                            : this.state.isLayoutComplete,
                        isHeaderChartSliderPanEnable: true,
                        cashFlowAggregatedDataState,
                        switchAccountInProgress: false,
                    }), () => {
                        if (!this.screenSwitchState) {
                            this.filtersAll(messageLink)
                        }
                    })
                }
            })
            .catch((err) => {
                setTimeout(() => {
                    const {accountBalanceChartData, cashFlowAggregatedData} = this.props
                    let {cashFlowDetailsData} = this.props
                    let obj = {}
                    const accountBalanceChartDataCopy = Object.assign({},
                        accountBalanceChartData)
                    const accountBalanceChartDataCopyState = JSON.parse(
                        JSON.stringify(this.state.accountBalanceChartDataState))
                    if (accountBalanceChartDataCopyState) {
                        const idxAccountBalanceChartData = accountBalanceChartDataCopyState.findIndex(
                            a => a.companyAccountId === currentSelectedAccountId)
                        accountBalanceChartDataCopyState[idxAccountBalanceChartData].accountBalanceChartData = accountBalanceChartDataCopy
                    }

                    this.headerChartX = new Animated.ValueXY()
                    if (err.path && (err.path.includes('ballance-chart') ||
                        err.path.includes('balance-chart'))) {
                        // this.setState({
                        //   isLayoutComplete: true,
                        //   cashFlowAggregatedDataStateArr: null,
                        //   accountBalanceChartDataState: accountBalanceChartDataCopyState,
                        //   cashFlowAggregatedDataState: null,
                        //   inProgress: false,
                        //   isHeaderChartSliderPanEnable: true,
                        //   error: getErrText(err),
                        //   switchAccountInProgress: false,
                        // })

                        let cashFlowAggregatedDataState = null
                        let cashFlowAggregatedDataStateArr = null
                        if (this.state.screenMode !== SCREEN_MODES.details &&
                            cashFlowAggregatedData) {
                            cashFlowAggregatedDataState = cashFlowAggregatedData.filter(
                                d => d.accountUuid !== null)

                            if (cashFlowAggregatedDataState.length) {
                                const balanceLastUpdatedDate = this.selectedAccounts[0].balanceLastUpdatedDate
                                cashFlowAggregatedDataStateArr = []
                                const past = cashFlowAggregatedDataState[0].accountTransactions.filter(
                                    (item) => item.transDate !== null && item.transDate <
                                        balanceLastUpdatedDate)
                                if (past.length) {
                                    cashFlowAggregatedDataStateArr.push({
                                        title: 'תנועות עבר',
                                        data: past,
                                    })
                                }
                                const nigreret = cashFlowAggregatedDataState[0].accountTransactions.filter(
                                    (item) => item.transDate === null)
                                if (nigreret.length) {
                                    cashFlowAggregatedDataStateArr.push({
                                        title: 'תנועות נגררות',
                                        data: nigreret,
                                    })
                                }
                                const future = cashFlowAggregatedDataState[0].accountTransactions.filter(
                                    (item) => item.transDate !== null && item.transDate >=
                                        balanceLastUpdatedDate)
                                if (future.length) {
                                    cashFlowAggregatedDataStateArr.push({
                                        title: 'תנועות עתידיות (צפויות)',
                                        data: future,
                                    })
                                }
                            }
                        }
                        this.headerChartX = new Animated.ValueXY()
                        let categoriesMatch = []
                        let payList = []
                        if (this.state.screenMode === SCREEN_MODES.details) {
                            if (cashFlowDetailsData && cashFlowDetailsData.cashFlowDetails) {
                                const dataCopy = JSON.parse(JSON.stringify(cashFlowDetailsData))
                                dataCopy.cashFlowDetails.forEach((trns, idx) => {
                                    trns.data.forEach((trns1, idx1) => {
                                        const found = this.state.categories.find(
                                            ctt => ctt.transTypeId === trns1.transTypeId)
                                        dataCopy.cashFlowDetails[idx].data[idx1].transType = found || this.state.categories[0]
                                    })
                                })
                                cashFlowDetailsData = dataCopy
                            }
                            if (this.selectedAccounts.length > 0) {
                                const balanceLastUpdatedDate = AppTimezone.moment(
                                    this.selectedAccounts[0].balanceLastUpdatedDate)
                                    .format('DD/MM/YY')
                                if (balanceLastUpdatedDate &&
                                    cashFlowDetailsData.cashFlowDetails) {
                                    const balanceLastUpdatedDateIdx = cashFlowDetailsData.cashFlowDetails.findIndex(
                                        (item) => item.title === balanceLastUpdatedDate)
                                    const balanceLastUpdatedDateArr = cashFlowDetailsData.cashFlowDetails.filter(
                                        (item) => item.title === balanceLastUpdatedDate)
                                    if (balanceLastUpdatedDateArr.length > 0) {
                                        const nigreretFalse = balanceLastUpdatedDateArr[0].data.filter(
                                            (item) => item.nigreret === false)
                                        const nigreretTrue = balanceLastUpdatedDateArr[0].data.filter(
                                            (item) => item.nigreret === true)
                                        if (nigreretTrue.length > 0 && nigreretFalse.length > 0) {
                                            const copy2 = JSON.parse(JSON.stringify(cashFlowDetailsData))
                                            copy2.cashFlowDetails[balanceLastUpdatedDateIdx].data = nigreretTrue
                                            if (nigreretFalse.length > 0) {
                                                copy2.cashFlowDetails.splice(
                                                    balanceLastUpdatedDateIdx + 1, 0, {
                                                        data: nigreretFalse,
                                                        first: false,
                                                        title: balanceLastUpdatedDateArr[0].title,
                                                    })
                                            }
                                            cashFlowDetailsData = copy2
                                        }
                                    }
                                }
                            }

                            let allRows = []
                            if (cashFlowDetailsData && cashFlowDetailsData.cashFlowDetails) {
                                cashFlowDetailsData.cashFlowDetails.forEach((section, idx) => {
                                    allRows = allRows.concat(section.data)
                                })
                            }
                            payList = Array.from(new Set(allRows.map(s => s.paymentDesc)))
                                .map(id => {
                                    return {
                                        id: id,
                                        press: !!(messageLink && id === 'Checks'),
                                    }
                                })
                            if (messageLink) {
                                delete this.props?.route?.params?.messageLink
                            }
                            categoriesMatch = Array.from(
                                new Set(allRows.map(s => s.transTypeId))).map(id => {
                                let obj1 = categoriesArr.find((cat) => cat.transTypeId === id)
                                if (!obj1) {
                                    const row = allRows.find((it) => it.transTypeId === id)
                                    obj1 = {
                                        iconType: row.iconType,
                                        transTypeId: id,
                                        transTypeName: row.transTypeName,
                                    }
                                }
                                return Object.assign(obj1, {
                                    press: false,
                                })
                            })
                        }

                        setCashFlowData(cashFlowDetailsData)

                        if (objParamas) {
                            this.setState(Object.assign(obj, {
                                cashFlowAggregatedDataStateArr,
                                cashFlowAggregatedDataState,
                                inProgress: !this.screenSwitchState,
                                isLayoutComplete: this.screenSwitchState
                                    ? true
                                    : this.state.isLayoutComplete,
                                openModalCreatePayments: true,
                                isHeaderChartSliderPanEnable: true,
                                dataTypePayments: objParamas.receiptTypeId,
                                switchAccountInProgress: false,
                                categoriesMatch,
                                payList,
                                categoriesMatchCopy: categoriesMatch,
                                payListCopy: payList,
                                accountBalanceChartDataState: accountBalanceChartDataCopyState,
                            }), () => {
                                if (!this.screenSwitchState) {
                                    this.filtersAll(messageLink)
                                }
                            })
                        } else {
                            this.setState(Object.assign(obj, {
                                categoriesMatch,
                                payList,
                                categoriesMatchCopy: categoriesMatch,
                                payListCopy: payList,
                                cashFlowAggregatedDataStateArr,
                                isLayoutComplete: this.screenSwitchState
                                    ? true
                                    : this.state.isLayoutComplete,
                                isHeaderChartSliderPanEnable: true,
                                cashFlowAggregatedDataState,
                                accountBalanceChartDataState: accountBalanceChartDataCopyState,
                                inProgress: false,
                                error: getErrText(err),
                                switchAccountInProgress: false,
                            }), () => {
                                if (!this.screenSwitchState) {
                                    this.filtersAll(messageLink)
                                }
                            })
                        }

                    } else {
                        this.setState({
                            cashFlowAggregatedDataStateArr: null,
                            accountBalanceChartDataState: accountBalanceChartDataCopyState,
                            isLayoutComplete: true,
                            inProgress: false,
                            isHeaderChartSliderPanEnable: true,
                            switchAccountInProgress: false,
                            error: getErrText(err),
                        })
                    }
                }, 500)
            })
    }

    filtersAll = (changeTypes) => {
        this.setState({
            inProgress: true,
        })
        setTimeout(() => {
            const {queryStatus, categoriesMatch, payList} = this.state
            const {cashFlowDetailsData} = this.props
            let cashFlowDetailsList = cashFlowDetailsData
            if (cashFlowDetailsData && cashFlowDetailsData.cashFlowDetails &&
                cashFlowDetailsData.cashFlowDetails.length) {
                cashFlowDetailsList = cashFlowDetailsData.cashFlowDetails
            } else {
                cashFlowDetailsList = []
            }

            let dataGraph = []
            let bankTrans = JSON.parse(JSON.stringify(cashFlowDetailsList))
            if (bankTrans.length) {
                if (queryStatus) {
                    try {
                        if ((queryStatus.query !== null && queryStatus.query !== '') ||
                            changeTypes) {
                            const categoriesMatchPressFilter = categoriesMatch.filter(
                                a => a.press === true)
                            const payListPressFilter = payList.filter(a => a.press === true)
                            const idxEmpty = []
                            if (bankTrans) {
                                bankTrans.forEach((section, idx) => {
                                    section.data = section.data.filter((item, index) => {
                                        // //console.log('item.transTypeId', item.transTypeId)
                                        // //console.log('item.paymentDesc', item.paymentDesc)
                                        const categoriesMatchPress = categoriesMatch.find(
                                            a => a.transTypeId === item.transTypeId).press
                                        const payListPress = payList.find(
                                            a => a.id === item.paymentDesc).press

                                        if (queryStatus.query !== null && queryStatus.query !==
                                            '') {
                                            return (
                                                (categoriesMatchPressFilter.length
                                                    ? categoriesMatchPress
                                                    : !categoriesMatchPress) &&
                                                (payListPressFilter.length
                                                    ? payListPress
                                                    : !payListPress) &&
                                                (
                                                    (item.transName && item.transName.toString()
                                                        .toLowerCase()
                                                        .includes(queryStatus.query.toLowerCase())) ||
                                                    (item.total && item.total.toString()
                                                        .includes(queryStatus.query)) ||
                                                    (item.asmachta && item.asmachta.toString()
                                                        .toLowerCase()
                                                        .includes(queryStatus.query.toLowerCase())) ||
                                                    (item.transDate &&
                                                        (queryStatus.query.toLowerCase() ===
                                                            AppTimezone.moment(item.transDate)
                                                                .format('DD/MM') ||
                                                            queryStatus.query.toLowerCase() ===
                                                            AppTimezone.moment(item.transDate)
                                                                .format('MM/YY') ||
                                                            queryStatus.query.toLowerCase() ===
                                                            AppTimezone.moment(item.transDate)
                                                                .format('DD/MM/YY')
                                                        )
                                                    )
                                                )
                                            )
                                        } else {
                                            return (
                                                (categoriesMatchPressFilter.length
                                                    ? categoriesMatchPress
                                                    : !categoriesMatchPress) &&
                                                (payListPressFilter.length
                                                    ? payListPress
                                                    : !payListPress)
                                            )
                                        }
                                    })
                                    // console.log('section---', section.data)
                                    dataGraph = dataGraph.concat(section.data)
                                    if (!section.data.length) {
                                        idxEmpty.push(idx)
                                    }
                                })
                            }
                            if (idxEmpty.length) {
                                bankTrans = bankTrans.filter((item) => item.data.length)
                            }
                        } else {
                            if (bankTrans) {
                                bankTrans.forEach((section, idx) => {
                                    dataGraph = dataGraph.concat(section.data)
                                })
                            }
                        }
                    } catch (e) {
                    }
                } else {
                    if (bankTrans) {
                        bankTrans.forEach((section, idx) => {
                            dataGraph = dataGraph.concat(section.data)
                        })
                    }
                }
                if (dataGraph.length) {
                    dataGraph.sort((a, b) => a.transDate - b.transDate)
                    const listDays = getListOfDatesInterval(
                        AppTimezone.moment(dataGraph[0].transDate),
                        AppTimezone.moment(dataGraph[dataGraph.length - 1].transDate),
                        'days',
                        'DD/MM/YY',
                    )
                    const hovaArr = []
                    const zchutArr = []
                    if (listDays) {
                        listDays.forEach((it) => {
                            const reducer = (accumulator, currentValue) => accumulator +
                                currentValue
                            const hova = dataGraph.filter(
                                (item) => item.expence === true && it ===
                                    AppTimezone.moment(item.transDate).format('DD/MM/YY'))
                            const zchut = dataGraph.filter(
                                (item) => item.expence === false && it ===
                                    AppTimezone.moment(item.transDate).format('DD/MM/YY'))

                            if (hova.length) {
                                hovaArr.push(hova.map((it1) => it1.total * -1).reduce(reducer))
                            } else {
                                hovaArr.push(0)
                            }
                            if (zchut.length) {
                                zchutArr.push(zchut.map((it1) => it1.total).reduce(reducer))
                            } else {
                                zchutArr.push(0)
                            }
                        })
                    }
                    const datesGraphList = Array.from(new Set(listDays.map(s => {
                        const day = s.split('/')[1] + '/' + s.split('/')[2]
                        return day
                    }))).map(da => {
                        return da
                    })

                    const pushIdx = []
                    let lenGlob = 0
                    if (datesGraphList) {
                        datesGraphList.forEach((dateMonth) => {
                            const lenOfDays = listDays.filter(
                                (it) => (it.split('/')[1] + '/' + it.split('/')[2]) ===
                                    dateMonth).length
                            lenGlob += lenOfDays
                            pushIdx.push({
                                date: dateMonth,
                                idx: (lenGlob - Math.floor(lenOfDays / 2)) - 1,
                            })
                        })
                    }
                    const monthYear = listDays.map((s, i) => {
                        const getIdx = pushIdx.find((it) => {
                            const isSameDate = (s.split('/')[1] + '/' + s.split('/')[2]) ===
                                it.date
                            const isSameIdx = (it.idx === i)
                            return isSameDate && isSameIdx
                        })
                        return getIdx ? getIdx.date : ''
                    })

                    let numberTickZchut = Math.round(Math.max(...zchutArr) /
                        ((Math.max(...zchutArr) - (Math.min(...hovaArr))) / 5))
                    numberTickZchut = numberTickZchut === 0 ? 1 : numberTickZchut
                    let numberTickHova = Math.round(Math.abs(Math.min(...hovaArr)) /
                        ((Math.max(...zchutArr) - (Math.min(...hovaArr))) / 5))
                    numberTickHova = numberTickHova === 0 ? 1 : numberTickHova
                    const part = ((Math.max(...zchutArr) - (Math.min(...hovaArr))) / 5)
                    const max = Math.max(...zchutArr) === 0 ? part : Math.max(...zchutArr)
                    const yAxisSums = Array.from(
                        new Array(numberTickZchut + numberTickHova + 1)).map((it, i) => {
                        return max - (part * i)
                    })
                    this.setState({
                        inProgress: false,
                        bankTrans: bankTrans,
                        datesGraphList: listDays,
                        bankTransGraphHova: hovaArr,
                        bankTransGraphZchut: zchutArr,
                        isLayoutComplete: true,
                        numberTickZchut,
                        numberTickHova,
                        yAxisSums,
                        monthYear,
                    })
                } else {
                    this.setState({
                        inProgress: false,
                        bankTrans: bankTrans,
                        datesGraphList: [],
                        bankTransGraphHova: [],
                        bankTransGraphZchut: [],
                        numberTickZchut: 2.5,
                        numberTickHova: 2.5,
                        yAxisSums: [],
                        monthYear: [],
                    })
                }
            } else {
                this.setState({
                    isReady: true,
                    isLayoutComplete: true,
                    inProgress: false,
                    bankTrans: bankTrans,
                    datesGraphList: [],
                    bankTransGraphHova: [],
                    bankTransGraphZchut: [],
                    numberTickZchut: 2.5,
                    numberTickHova: 2.5,
                    yAxisSums: [],
                    monthYear: [],
                })
            }

            if (this.state.bankTransIdOpened) {
                const lastRowOpened = bankTrans.find((item) => item.data.find(
                    (row) => row.transId === this.state.bankTransIdOpened))
                if (lastRowOpened) {
                    const lastRow = lastRowOpened.data.find(
                        (item) => item.transId === this.state.bankTransIdOpened)
                    if (lastRow) {
                        this.openBottomSheet(lastRow, true)
                    }
                }
            }
        }, 100)
    }

    searchQuery = (query) => {
        let valuesSave = Object.assign({}, this.state.queryStatus)
        valuesSave.query = (query === '') ? null : query
        this.setState({queryStatus: valuesSave})
        setTimeout(() => {
            // console.log(this.state.queryStatus)
            this.filtersAll()
        }, 20)
    }

    isSearchOpen = (isSearchOpen) => {
        if (isSearchOpen) {
            // if (this.state.isScreenSwitchState) {
            //   this.handleChangeScreenMode(true, false, true)
            // } else {
            let queryStatus = Object.assign({}, this.state.queryStatus)
            queryStatus.query = null

            this.setState({
                isSearchOpen: !isSearchOpen,
                queryStatus,
            })
            setTimeout(() => {
                // //console.log(this.state.queryStatus)
                // this.filtersAll()
                this.handleSetDates({
                    dateFromTimestamp: AppTimezone.moment().valueOf(),
                    dateTillTimestamp: AppTimezone.moment().add(1, 'month').valueOf(),
                })
            }, 20)
            // }
        } else {
            this.setState({
                isSearchOpen: !isSearchOpen,
                isScreenSwitchState: this.screenSwitchState,
            })
            if (this.screenSwitchState) {
                setTimeout(() => {
                    this.handleChangeScreenMode(false, true)
                }, 20)
            }
        }
    }

    handleDeletePays = (i) => () => {
        const {
            payListCopy,
        } = this.state
        let payList = JSON.parse(JSON.stringify(payListCopy))
        const index = payList.findIndex((it) => it.id === i.id)
        payList[index].press = false
        this.setState({
            payListCopy: payList,
            payList: payList,
        })
        this.filtersAll(true)
    }

    handleDeleteCategory = (i) => () => {
        const {
            categoriesMatchCopy,
        } = this.state
        let categoriesMatch = JSON.parse(JSON.stringify(categoriesMatchCopy))
        const index = categoriesMatch.findIndex(
            (it) => it.transTypeId === i.transTypeId)
        categoriesMatch[index].press = false
        this.setState({
            categoriesMatchCopy: categoriesMatch,
            categoriesMatch: categoriesMatch,
        })
        this.filtersAll(true)
    }

    handleToggleCategory = (i) => () => {
        const {
            categoriesMatchCopy,
        } = this.state
        let categoriesMatch = JSON.parse(JSON.stringify(categoriesMatchCopy))
        const index = categoriesMatch.findIndex(
            (it) => it.transTypeId === i.transTypeId)
        categoriesMatch[index].press = !categoriesMatch[index].press
        this.setState({
            categoriesMatchCopy: categoriesMatch,
        })
    }

    handleCancelSaveCategories = () => {
        const {
            categoriesMatch,
        } = this.state

        this.setState({
            categoriesMatchCopy: categoriesMatch,
            categoriesMatchModal: false,
        })
    }

    handleSaveCategories = () => {
        const {
            categoriesMatchCopy,
        } = this.state
        this.setState({
            categoriesMatch: categoriesMatchCopy,
            categoriesMatchModal: false,
        })
        this.filtersAll(true)
    }

    handleRemoveAllCategories = () => {
        const {
            categoriesMatchCopy,
        } = this.state
        let categoriesMatch = JSON.parse(JSON.stringify(categoriesMatchCopy))
        categoriesMatch.forEach(it => {
            it.press = false
        })
        this.setState({
            categoriesMatchCopy: categoriesMatch,
        })
    }

    handleTogglePays = (i) => () => {
        const {
            payListCopy,
        } = this.state
        let payList = JSON.parse(JSON.stringify(payListCopy))
        const index = payList.findIndex((it) => it.id === i.id)
        payList[index].press = !payList[index].press
        this.setState({
            payListCopy: payList,
        })
    }

    handleCancelSavePays = () => {
        const {
            payList,
        } = this.state

        this.setState({
            payListCopy: payList,
            payListModal: false,
        })
    }

    handleSavePays = () => {
        const {
            payListCopy,
        } = this.state
        this.setState({
            payList: payListCopy,
            payListModal: false,
        })
        this.filtersAll(true)
    }

    handleRemoveAllPays = () => {
        const {
            payListCopy,
        } = this.state
        let payList = JSON.parse(JSON.stringify(payListCopy))
        payList.forEach(it => {
            it.press = false
        })
        this.setState({
            payListCopy: payList,
        })
    }

    handleModalTypes = (type) => () => {
        if (type === 'categoriesMatchModal') {
            this.setState({
                categoriesMatchModal: true,
            })
        } else if (type === 'payListModal') {
            this.setState({
                payListModal: true,
            })
        }
    }

    divideList(list) {
        const arr = []
        list.forEach((item, i) => {
            if (i % 4 === 0) {
                arr.push([item])
            } else {
                arr[arr.length - 1].push(item)
            }
        })
        if (arr[arr.length - 1].length < 4) {
            for (let x = 0; x < 5 - arr[arr.length - 1].length; x++) {
                arr[arr.length - 1].push({
                    press: null,
                })
            }
        }
        return arr
    }

    openGraph = () => {
        this.setState({
            showGraph: true,
        })
    }

    closeGraph = () => {
        this.setState({
            showGraph: false,
        })
    }

    toFixedNum(num) {
        const numSplit = num.toString().split('.')
        if (numSplit.length > 1) {
            const first = numSplit[0]
            const point = numSplit[1].substring(0, 1)
            if (point === '0' || (first.replace(/-/g, '').length >= 2)) {
                return Number(first)
            } else {
                return Number(first + '.' + point)
            }
        } else {
            return Number(num)
        }
    }

    checkIfK(num) {
        num = Number(num.toString().split('.')[0])
        if (num.toString().replace(/-/g, '').length >= 7) {
            return this.toFixedNum(num / 1000000) + 'm'
        } else if (num.toString().replace(/-/g, '').length >= 4) {
            return this.toFixedNum(num / 1000) + 'k'
        } else {
            return this.toFixedNum(num)
        }
    }

    onGraphLayout = (e) => {
        const {width, height} = e?.nativeEvent?.layout || {};
        if (typeof width === 'number' && typeof height === 'number') {
            const {graphContainerWidth, graphContainerHeight} = this.state;
            if (width !== graphContainerWidth || height !== graphContainerHeight) {
                this.setState({graphContainerWidth: width, graphContainerHeight: height});
            }
        }
    };

    getAggregateData = () => {
        const {dispatch, currentCompanyId} = this.props
        const {dateFromTimestamp, dateTillTimestamp} = this.state

        return dispatch(getCashFlowAggregateData({
            companyAccountIds: this.accountIdsForRequest,
            companyId: currentCompanyId,
            dateFrom: AppTimezone.moment(dateFromTimestamp).toISOString(),
            dateTill: AppTimezone.moment(dateTillTimestamp).toISOString(),
            expence: -1,
        }, true))
    }

    getDetailsData = () => {
        const {currentCompanyId, dispatch} = this.props
        const {dateFromTimestamp, dateTillTimestamp} = this.state

        return dispatch(getCashFlowDetailsData({
            companyAccountIds: this.accountIdsForRequest,
            companyId: currentCompanyId,
            dateFrom: AppTimezone.moment(dateFromTimestamp).toISOString(),
            dateTill: AppTimezone.moment(dateTillTimestamp).toISOString(),
            expence: -1,
        }))
    }

    getChartData = () => {
        const {dispatch, currentCompanyId} = this.props
        const {dateFromTimestamp, dateTillTimestamp} = this.state

        return dispatch(getCashFlowBalanceChartData({
            companyAccountIds: this.accountIdsForRequest,
            companyId: currentCompanyId,
            dateFrom: AppTimezone.moment(dateFromTimestamp).toISOString(),
            dateTill: AppTimezone.moment(dateTillTimestamp).toISOString(),
        }))
    }

    handleSelectAccounts = (selectedGroup, selectedAccountIds = [], fn) => {
        let accountBalanceChartDataState = JSON.parse(JSON.stringify(selectedAccountIds))

        if (accountBalanceChartDataState.length > 1) {
            accountBalanceChartDataState.unshift(null)
        }
        accountBalanceChartDataState = accountBalanceChartDataState.map((id) => {
            let creditLimit
            if (id === null) {
                creditLimit = this.props.accounts.filter(a => selectedAccountIds.includes(a.companyAccountId))
                    .reduce((memo, account) => {
                        return memo + account.creditLimit
                    }, 0)
            } else {
                creditLimit = this.props.accounts.filter(
                    a => selectedAccountIds.includes(a.companyAccountId))
                    .find(a => a.companyAccountId === id).creditLimit
            }

            return {
                creditLimit: creditLimit,
                companyAccountId: id,
                accountBalanceChartData: null,
            }
        })

        this.setState({
            selectedAccountIds,
            selectedGroup,
            currentSelectedAccountId: selectedAccountIds.length > 1
                ? null
                : selectedAccountIds[0],
            accountBalanceChartDataState,
        }, () => {
            if (typeof fn === 'function') {
                return fn()
            }
        })
    }

    handleForceSelectAccount = (id) => {
        let creditLimit
        if (id === null) {
            creditLimit = this.props.accounts.filter(a => id === a.companyAccountId)
                .reduce((memo, account) => {
                    return memo + account.creditLimit
                }, 0)
        } else {
            creditLimit = this.props.accounts.find(
                a => a.companyAccountId === id).creditLimit
        }
        this.setState(
            {
                currentSelectedAccountId: id,
                selectedAccountIds: [id],
                accountBalanceChartDataState: [
                    {
                        companyAccountId: id,
                        accountBalanceChartData: null,
                        creditLimit: creditLimit,
                    }],
                alertDetailsIsOpen: false,
            },
            this.handleApplySelectedAccounts,
        )
    }

    handleCloseAccountsModal = () => this.setState({accountsModalIsOpen: false})

    handleOpenAccountsModal = () => this.setState({
        accountsModalIsOpen: true,
        selectedAccountIdsSave: JSON.parse(JSON.stringify(this.state.selectedAccountIds)),
        selectedGroupSave: JSON.parse(JSON.stringify(this.state.selectedGroup)),
    })

    handleOpenCalendarModal = () => this.setState({calendarModalIsOpen: true})

    handleCloseCalendarModal = () => this.setState({calendarModalIsOpen: false})

    handleApplySelectedAccounts = () => {
        this.props.dispatch(selectAccounts(this.state.selectedAccountIds))
        this.handleCloseAccountsModal()
        this.getScreenData()
    }

    handleCloseSelectedAccounts = () => {
        this.setState({
            accountsModalIsOpen: false,
            selectedAccountIds: JSON.parse(JSON.stringify(this.state.selectedAccountIdsSave)),
            selectedGroup: JSON.parse(JSON.stringify(this.state.selectedGroupSave)),
        })
    }

    removeItem = (item, type) => {
        this.handleRemoveRowModal(false)
        if ((item.targetType === 'CCARD_TAZRIM' ||
            item.targetType === 'LOAN_TAZRIM' ||
            item.targetType === 'SOLEK_TAZRIM') && (type)
        ) {
            new Api({endpoint: 'cyclic-trans/cfl/single'}).post({
                body: item,
            })
                .then(data => {
                    let transId, dateFrom
                    if (data && Array.isArray(data.transes) && data.transes.length > 0) {
                        transId = data.transes[0].transId
                        dateFrom = data.transes[0].kvuaDateFrom
                    } else {
                        transId = data.transId
                        dateFrom = data.kvuaDateFrom
                    }
                    const pathMain = (!type) ? 'payments' : 'cyclic-trans'
                    new Api(
                        {endpoint: `${pathMain}/cfl/${item.targetType}/delete`}).post({
                        body: {
                            companyAccountId: item.companyAccountId,
                            transId: transId,
                            dateFrom: item.kvuaDateFrom ? item.kvuaDateFrom : dateFrom,
                        },
                    })
                        .then(() => {
                            this.close()
                            this.getScreenData()
                        })
                        .catch(() => this.close())
                })
                .catch(() => {
                })
        } else {
            const pathMain = (!type) ? 'payments' : 'cyclic-trans'
            new Api({endpoint: `${pathMain}/cfl/${item.targetType}/delete`}).post({
                body: {
                    companyAccountId: item.companyAccountId,
                    transId: item.transId,
                    dateFrom: item.kvuaDateFrom,
                },
            })
                .then(() => {
                    this.close()
                    this.getScreenData()
                })
                .catch(() => this.close())
        }
    }

    handleSetHeaderHeight = (e) => {
        this.scrollY = new Animated.Value(IS_IOS ? -e.nativeEvent.layout.height : 0)
        this.setState({
            headerMaxHeight: e.nativeEvent.layout.height,
            isLayoutComplete: true,
            scrollAnim: new Animated.Value(IS_IOS ? -e.nativeEvent.layout.height : 0),
        })
    }

    handleSetAlertPosition = (e) => this.setState(
        {alertYPosition: e.nativeEvent.layout.y})

    handleToggleAlertDetails = () => this.setState({alertDetailsIsOpen: !this.state.alertDetailsIsOpen})

    handleSetDates = ({dateFromTimestamp, dateTillTimestamp}) => {
        const {selectedAccountIds} = this.state
        let accountBalanceChartDataState = JSON.parse(
            JSON.stringify(selectedAccountIds))

        if (accountBalanceChartDataState.length > 1) {
            accountBalanceChartDataState.unshift(null)
        }
        accountBalanceChartDataState = accountBalanceChartDataState.map((id) => {
            let creditLimit
            if (id === null) {
                creditLimit = this.props.accounts.filter(
                    a => selectedAccountIds.includes(a.companyAccountId))
                    .reduce((memo, account) => {
                        return memo + account.creditLimit
                    }, 0)
            } else {
                creditLimit = this.props.accounts.filter(
                    a => selectedAccountIds.includes(a.companyAccountId))
                    .find(a => a.companyAccountId === id).creditLimit
            }

            return {
                creditLimit: creditLimit,
                companyAccountId: id,
                accountBalanceChartData: null,
            }
        })
        this.setState({
            dateFromTimestamp,
            dateTillTimestamp,
            isDefDates: false,
            calendarModalIsOpen: false,
            accountBalanceChartDataState,
        }, this.getScreenData)
    }

    handleChangeScreenMode = (state, isOpen, closeState) => {
        const {screenMode} = this.state

        const newScreenMode = state ? SCREEN_MODES.aggregate : SCREEN_MODES.details
        if (screenMode === newScreenMode) {
            return
        }
        let queryStatus = Object.assign({}, this.state.queryStatus)
        queryStatus.query = null
        this.setState({
            queryStatus,
            isScreenSwitchState: closeState ? false : this.state.isScreenSwitchState,
            changeScreenModeInProgress: true,
            inProgress: true,
            isLayoutComplete: isOpen || false,
            isSearchOpen: isOpen || false,
            screenMode: newScreenMode,
        })
        if (!isOpen) {
            this.setState({
                dateFromTimestamp: (screenMode === SCREEN_MODES.details)
                    ? AppTimezone.moment().valueOf()
                    : this.selectedAccounts.length > 0
                        ? AppTimezone.moment(
                            this.selectedAccounts[0].balanceLastUpdatedDate).valueOf()
                        : AppTimezone.moment().valueOf(),
                dateTillTimestamp: (screenMode === SCREEN_MODES.details)
                    ? AppTimezone.moment().add(1, 'month').valueOf()
                    : this.selectedAccounts.length > 0 ? AppTimezone.moment(
                        this.selectedAccounts[0].balanceLastUpdatedDate)
                        .add(30, 'day')
                        .valueOf() : AppTimezone.moment().add(1, 'month').valueOf(),
            }, () => {
                return this.getScreenData()
                    .then(() => this.setState({
                        inProgress: false,
                        changeScreenModeInProgress: false,
                    }))
                    .catch((err) => this.setState({
                        inProgress: false,
                        changeScreenModeInProgress: false,
                        error: getErrText(err),
                    }))
            })
        } else {
            return this.getScreenData()
                .then(() => this.setState({
                    inProgress: false,
                    changeScreenModeInProgress: false,
                }))
                .catch((err) => this.setState({
                    inProgress: false,
                    changeScreenModeInProgress: false,
                    error: getErrText(err),
                }))
        }

    }

    closeModalCreatePayments = () => {
        this.setState({openModalCreatePayments: false})
    }

    handleMoveHeaderSlider = (e, gesture) => {
        const {isHeaderChartSliderPanEnable} = this.state
        if (!gesture || !isHeaderChartSliderPanEnable) {
            return
        }

        const {dx} = gesture
        const finishPoint = winWidth / 2 - 50

        if (dx >= finishPoint && this.hasNextAccount) {
            this.setState({isHeaderChartSliderPanEnable: false})
            return Animated.timing(this.headerChartX, {
                toValue: {
                    x: winWidth,
                    y: 0,
                },
                duration: 500,
                useNativeDriver: true,
            }).start(this.selectPreviousAccount)
        }

        if (dx < 0 && dx <= -(finishPoint) && this.hasPreviousAccount) {
            this.setState({isHeaderChartSliderPanEnable: false})
            Animated.timing(this.headerChartX, {
                toValue: {
                    x: -winWidth,
                    y: 0,
                },
                duration: 500,
                useNativeDriver: true,
            }).start(this.selectNextAccount)
        }
    }

    selectNextAccount = () => {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        if (!this.canChangeAccountsBySlider) {
            return
        }

        if (!currentSelectedAccountId) {
            return this.setState({currentSelectedAccountId: selectedAccountIds[0]},
                this.getScreenData)
        }

        const index = this.nextAccountIndex
        this.setState({
            currentSelectedAccountId: index === 0 ? null : selectedAccountIds[index -
            1],
        }, this.getScreenData)
    }

    selectPreviousAccount = () => {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        if (!this.canChangeAccountsBySlider) {
            return
        }

        if (!currentSelectedAccountId) {
            return this.setState(
                {currentSelectedAccountId: last(selectedAccountIds)},
                this.getScreenData)
        }

        const index = this.previousAccountIndex
        this.setState({
            currentSelectedAccountId: index === 0 ? null : selectedAccountIds[index -
            1],
        }, this.getScreenData)
    }

    componentDidMount() {
        this._deltaY = new Animated.Value(0)
        this.backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', this.handleBackPress)
        const {currentCompanyId, accountGroups} = this.props
        if (currentCompanyId) {
            getAccountCflTransTypeApi.post({body: {uuid: currentCompanyId}})
                .then(data => {
                    this.setState({
                        categories: data.filter(item => item.shonaScreen),
                        categoriesArr: data,
                    }, () => {
                        const selectedAccountIds = this.props?.route?.params?.selectedAccountIds
                        const messageLink = this.props?.route?.params?.messageLink
                        if (selectedAccountIds) {
                            let currency
                            if (accountGroups.hasOwnProperty(DEFAULT_PRIMARY_CURRENCY)) {
                                currency = DEFAULT_PRIMARY_CURRENCY
                            } else {
                                currency = Object.keys(accountGroups)[0]
                            }
                            this.handleSelectAccounts(currency, selectedAccountIds, () => {
                                this.setState({
                                    isReady: true,
                                }, () => {
                                    setTimeout(() => {
                                        if (this.props?.route?.params.selectedAccountIds) {
                                            delete this.props?.route?.params.selectedAccountIds
                                        }
                                        const balanceLastUpdatedDate = this.selectedAccounts.length > 0
                                            ? this.selectedAccounts[0].balanceLastUpdatedDate
                                            : AppTimezone.moment().valueOf()
                                        this.setState({
                                            dateFromTimestamp: messageLink ? AppTimezone.moment()
                                                .valueOf() : AppTimezone.moment(balanceLastUpdatedDate)
                                                .valueOf(),
                                            dateTillTimestamp: messageLink ? AppTimezone.moment()
                                                .valueOf() : AppTimezone.moment(balanceLastUpdatedDate)
                                                .add(30, 'day')
                                                .valueOf(),
                                        }, () => {
                                            this.getScreenData()
                                        })
                                    }, 200)
                                })
                            })
                        } else {
                            this.setState({isReady: true}, this.selectDefaultAccounts)
                        }
                    })

                })
                .catch((err) => this.setState({
                    isReady: true,
                    error: getErrText(err),
                }))
        }
    }

    handleRemoveRowModal = (state) => this.setState({removeRowModalOpen: state})

    handleRemoveRowModalCb = (item, state) => {
        if (state) {
            this.setState({rowInfo: item})
            this.handleRemoveRowModal(state)
        } else {
            this.handleRemoveRowModal(state)
            setTimeout(() => {
                this.setState({rowInfo: item})
            }, 20)
        }
    }

    minOldestTransDateInSelectedAccounts = () => {
        if (!this.selectedAccounts || !this.selectedAccounts.length) {
            return null
        }

        return this.selectedAccounts.reduce((accmltr, acc) => {
            return Number.isFinite(acc.oldestTransDate) &&
            (accmltr === null || acc.oldestTransDate < accmltr)
                ? acc.oldestTransDate : accmltr
        }, null)
    }

    handlePopRowEditsModal = (item) => {
        this.setState({
            rowInfo: item,
            editRowModalOpen: true,
        })
    }

    updateRow = (reload, data) => {
        this.setState({
            editRowModalOpen: false,
        })
        this.getScreenData()

        // if (reload) {
        //   this.getScreenData()
        // } else {
        //   if (data) {
        //     if (this.state.screenMode === SCREEN_MODES.details) {
        //       const { cashFlowDetailsData } = this.props
        //       let dataArr = Object.assign({}, cashFlowDetailsData)
        //       dataArr.cashFlowDetails.forEach((parent, idx) => {
        //         parent.data.forEach((item, idx1) => {
        //           if (item.transId === data.transId) {
        //             cashFlowDetailsData.cashFlowDetails[idx].data[idx1] = data
        //           }
        //         })
        //       })
        //       this.props.dispatch(dispatch => {
        //         return dispatch({ type: GET_CASHFLOW_DATA_DETAILS, payload: dataArr })
        //       })
        //     } else {
        //       this.setState({
        //         itemUpdate: data,
        //       })
        //     }
        //     if (!this.screenSwitchState) {
        //       this.filtersAll()
        //     } else {
        //       setTimeout(() => {
        //         this.setState({
        //           refresh: !this.state.refresh,
        //         })
        //       }, 200)
        //     }
        //   }
        // }
    }

    addMovement = (type) => () => {
        if (this.props?.route?.params?.objParamas) {
            delete this.props?.route?.params?.objParamas
        }

        this.setState({
            openModalCreatePayments: true,
            dataTypePayments: type,
        })
    }

    goToMatch = () => {
        const selectedAccounts = JSON.parse(JSON.stringify(this.selectedAccounts))
        let id
        if (selectedAccounts.length > 1) {
            const primaryAccount = selectedAccounts.filter(
                a => a.primaryAccount === true)
            if (primaryAccount.length) {
                id = primaryAccount[0].companyAccountId
            } else {
                selectedAccounts.sort((a, b) => {
                    return a.dateCreated - b.dateCreated
                })
                id = selectedAccounts[0].companyAccountId
            }
        } else {
            id = selectedAccounts[0].companyAccountId
        }
        goTo(this.props.navigation, 'BANK_MATCH', {
            selectedAccountIds: id,
        })
    }

    componentWillUnmount() {
        if (this.backHandlerSubscription && this.backHandlerSubscription.remove) {
            this.backHandlerSubscription.remove()
        }
    }

    refresh = () => {
        return this.getScreenData()
    }

    handleBackPress = () => {
        this.props.dispatch(setOpenedBottomSheet(false))
        goToBack(this.props.navigation)
        return true
    }

    onIndexChanged = (index) => {
        const {
            selectedAccountIds,
        } = this.state

        // //console.log(index === 0 ? null : selectedAccountIds[index - 1])

        this.setState({
            selectedIndex: index,
            currentSelectedAccountId: index === 0 && selectedAccountIds.length > 1
                ? null
                : selectedAccountIds[index - 1],
        }, () => this.getScreenData(false, true))
    }

    handleSetScrollPosition = (y) => {
        this.setState({currentScrollPosition: y})
        Keyboard.dismiss()
    }

    goToRECOMMENDATION = () => {
        goTo(this.props.navigation, 'RECOMMENDATION')
    }

    handleSetRef = (ref) => {
        this.listRef = ref
    }

    openBottomSheet = (dataRow, notChange) => {
        this.setState({
            dataRow,
            bankTransIdOpened: null,
            categoryItem: null,
        })
        if ((dataRow.targetType === 'CYCLIC_TRANS' && dataRow.unionId !== null) ||
            dataRow.pictureLink) {
            setTimeout(() => {
                this.getDetails()
            }, 50)
        }
        if (!notChange) {
            if (this.listRef && this.listRef.snapToIndex) {
                this.listRef.snapToIndex(0)
            }
        }
    }

    close = () => {
        this.setState({
            dataRow: null,
            details: null,
        })
        if (this.listRef && this.listRef.close) {
            this.listRef.close()
        }
    }

    onDrawerSnap = (states) => {
        const index = states;
        // console.log('index---', index)
        if (index === 0) {
            // console.log('Top')
            this.setState({
                currentOpenItemIndex: 'Top',
            })
        } else if (index === 1) {
            // console.log('Middle')
            this.setState({
                currentOpenItemIndex: 'Middle',
            })
        } else if (index === 2 || index === -1) {
            // console.log('Close')
            this.setState({
                dataRow: null,
                details: null,
                currentOpenItemIndex: null,
            })
        }
    }
    handleToggleEditDesc = () => {
        const {dataRow} = this.state
        this.setState({
            editDescModal: !this.state.editDescModal,
            copyMainDesc: dataRow.transName.replace(/\n/g, ''),
        })
    }

    handleUpdateFieldValid = name => val => {
        let value = val.nativeEvent.text || ''
        this.setState({[name]: !!(value && (value.length !== 0))})
    }

    handleUpdateFields = name => val => {
        let value = val || ''
        value = value.toString().replace(getEmoji(), '').replace(/\n/g, '')

        this.setState({[name]: value})
        this.handleUpdateFieldValid(`${name}Valid`)({
            nativeEvent: {
                text: value,
            },
        })
    }
    handleOpenCategoriesModal = () => {
        this.setState({categoriesModalIsOpen: true})
    }

    handleOpenCategoriesInsideModal = (
        category, idxCategory, bankTrans) => () => {
        this.setState({
            categoriesModalIsOpen: true,
            categoryItem: Object.assign(bankTrans, category),
            idxCategory: idxCategory,
        })
    }

    handleSelectCategory = (category) => {
        const {dataRow, categoryItem} = this.state
        if (categoryItem) {
            if (!categoryItem || categoryItem.transTypeId === category.transTypeId) {
                return
            }

            const newBankTrans = {
                ...categoryItem,
                iconType: category.iconType,
                transTypeId: category.transTypeId,
                transTypeName: category.transTypeName,
            }
            return this.handleUpdateBankTrans(newBankTrans)
        } else {
            if (!dataRow || dataRow?.transType?.transTypeId === category?.transTypeId) {
                return
            }
            let dataRows = JSON.parse(JSON.stringify(dataRow))
            dataRows.transType = Object.assign(dataRows.transType, {
                iconType: category.iconType,
                transTypeId: category.transTypeId,
                transTypeName: category.transTypeName,
            })
            const newBankTrans = {
                ...dataRows,
            }
            return this.handleUpdateBankTrans(newBankTrans)
        }
    }

    handleUpdateBankTrans = (newBankTrans) => {
        if (this.state.categoryItem) {
            const details = JSON.parse(JSON.stringify(this.state.details))
            details[this.state.idxCategory] = newBankTrans
            this.setState({
                details,
                categoriesModalIsOpen: false,
                updateTypePopup: Object.assign(newBankTrans, {
                    updateType: 'future',
                }),
            })
        } else {
            const dataOfRow = this.state.dataRow
            if (dataOfRow.transType.transTypeId !==
                newBankTrans.transType.transTypeId) {
                this.setState({
                    dataRow: {...newBankTrans},
                    categoriesModalIsOpen: false,
                })
                setTimeout(() => {
                    this.handleUpdateTrans({...newBankTrans})
                }, 20)
            } else {
                this.setState({
                    dataRow: {...newBankTrans},
                    categoriesModalIsOpen: false,
                })
            }
        }
    }

    handleUpdateTrans = (dataOfRow) => {
        if (dataOfRow.targetType === 'BANK_TRANS') {
            accountCflDataUpdateApi.post({
                body: {
                    'asmachta': dataOfRow.asmachta,
                    'bank': dataOfRow.bank,
                    'chequeNo': dataOfRow.chequeNo,
                    'companyAccountId': dataOfRow.companyAccountId,
                    'companyId': exampleCompany.isExample
                        ? '856f4212-3f5f-4cfc-b2fb-b283a1da2f7c'
                        : dataOfRow.companyId,
                    'expence': dataOfRow.expence,
                    'kvuaDateFrom': dataOfRow.kvuaDateFrom,
                    'kvuaDateTill': dataOfRow.kvuaDateTill,
                    'linkId': dataOfRow.linkId,
                    'nigreret': dataOfRow.nigreret,
                    'originalDate': dataOfRow.originalDate,
                    'paymentDesc': dataOfRow.paymentDesc,
                    'pictureLink': dataOfRow.pictureLink,
                    'sourceProgramName': dataOfRow.sourceProgramName,
                    'targetOriginalTotal': dataOfRow.targetOriginalTotal,
                    'targetType': dataOfRow.targetType,
                    'targetTypeId': dataOfRow.targetTypeId,
                    'total': dataOfRow.total,
                    'transDate': dataOfRow.nigreret
                        ? dataOfRow.originalDate
                        : dataOfRow.transDate,
                    'transDesc': dataOfRow.transDesc,
                    'transId': dataOfRow.transId,
                    'transName': dataOfRow.transName,
                    'transTypeId': dataOfRow.transType.transTypeId,
                    'uniItra': dataOfRow.uniItra,
                    'uniItraColor': dataOfRow.uniItraColor,
                },
            }).then(() => {
                this.updateRow(false, dataOfRow)
            }).catch(() => {
                this.updateRow(false)
            })
        } else if (dataOfRow.targetType === 'LOAN_TAZRIM' ||
            dataOfRow.targetType === 'CCARD_TAZRIM' || dataOfRow.targetType ===
            'SOLEK_TAZRIM') {
            const body = Object.assign({}, dataOfRow)
            if (body.mutavArray && !Array.isArray(body.mutavArray)) {
                body.mutavArray = []
            }
            new Api({endpoint: 'cyclic-trans/cfl/single'}).post({
                body: body,
            })
                .then(data => {
                    let dataRow
                    if (data && Array.isArray(data.transes) && data.transes.length > 0) {
                        if ('asmachta' in data.transes[0] && data.transes[0].asmachta ===
                            '') {
                            data.transes[0].asmachta = null
                        }
                        dataRow = Object.assign(JSON.parse(JSON.stringify(dataOfRow)),
                            data.transes[0])
                        if (!dataRow.autoUpdateTypeName ||
                            (dataRow.autoUpdateTypeName && dataRow.autoUpdateTypeName !==
                                'USER_DEFINED_TOTAL' && dataRow.autoUpdateTypeName !==
                                'USER_CURRENT_TOTAL')) {
                            dataRow.autoUpdateTypeName = 'AVG_3_MONTHS'
                        }

                        if (!dataRow.transFrequencyName || dataRow.transFrequencyName ===
                            '') {
                            dataRow.transFrequencyName = 'NONE'
                        }
                        if (!dataRow.expirationDate) {
                            dataRow.expirationDate = AppTimezone.moment().valueOf()
                            dataRow.endDate = 'none'
                        } else {
                            dataRow.endDate = 'on'
                        }
                        dataRow.timesValue = 0
                    } else {
                        dataRow = JSON.parse(JSON.stringify(dataOfRow))
                        if (!dataRow.autoUpdateTypeName ||
                            (dataRow.autoUpdateTypeName && dataRow.autoUpdateTypeName !==
                                'USER_DEFINED_TOTAL' && dataRow.autoUpdateTypeName !==
                                'USER_CURRENT_TOTAL')) {
                            dataRow.autoUpdateTypeName = 'AVG_3_MONTHS'
                        }
                        if (!dataRow.transFrequencyName || dataRow.transFrequencyName ===
                            '') {
                            dataRow.transFrequencyName = 'NONE'
                        }
                        if (!dataRow.expirationDate) {
                            dataRow.expirationDate = AppTimezone.moment().valueOf()
                            dataRow.endDate = 'none'
                        } else {
                            dataRow.endDate = 'on'
                        }
                        dataRow.timesValue = 0
                        let targetType = dataRow.targetType
                        if (targetType === 'CYCLIC_TRANS') {
                            let mutavArray = dataRow.mutavArray
                            if (mutavArray && Array.isArray(mutavArray)) {
                                mutavArray = mutavArray.filter(
                                    (item) => item.biziboxMutavId && item.total !== null &&
                                        item.total !== '')
                            }
                            if (
                                !(mutavArray && Array.isArray(mutavArray) &&
                                    mutavArray.length === 1 && mutavArray[0].biziboxMutavId !==
                                    null) &&
                                !(mutavArray && Array.isArray(mutavArray) && mutavArray.length >
                                    1)
                            ) {
                                if (mutavArray !== null && !Array.isArray(mutavArray)) {
                                    dataRow.mutavArray = null
                                }
                            }

                            if (targetType === 'CYCLIC_TRANS' &&
                                ['MONTH', 'WEEK'].includes(dataRow.transFrequencyName) &&
                                dataRow.transDate) {
                                if (dataRow.transFrequencyName === 'WEEK') {
                                    dataRow.frequencyDay = (AppTimezone.moment(dataRow.transDate)
                                        .format('dddd')).toUpperCase()
                                }
                                if (dataRow.transFrequencyName === 'MONTH') {
                                    dataRow.frequencyDay = AppTimezone.moment(dataRow.transDate)
                                        .format('D')
                                }
                            }
                            if (dataRow.transFrequencyName === 'WEEK' && dataRow.transDate) {
                                dataRow.frequencyDay = (AppTimezone.moment(dataRow.transDate)
                                    .format('dddd')).toUpperCase()
                            }
                            if (dataRow.transFrequencyName === 'MONTH' && dataRow.transDate) {
                                dataRow.frequencyDay = AppTimezone.moment(dataRow.transDate)
                                    .format('D')
                            }
                        } else {

                        }
                    }
                    new Api(
                        {endpoint: `cyclic-trans/cfl/${dataOfRow.targetType}/update`}).post(
                        {
                            body: {
                                'frequencyAutoUpdateTypeName': dataRow.frequencyAutoUpdateTypeName,
                                'companyAccountId': dataRow.companyAccountId,
                                'expence': dataRow.expence,
                                'paymentDesc': dataRow.paymentDesc,
                                'targetType': dataRow.targetType,
                                'total': dataRow.total,
                                'transDate': dataRow.transDate,
                                'transId': dataRow.transId,
                                'transName': dataRow.transName,
                                'transTypeId': dataOfRow.transType.transTypeId,
                                'autoUpdateTypeName': dataRow.autoUpdateTypeName,
                                'expirationDate': dataRow.expirationDate,
                                'frequencyDay': dataRow.frequencyDay,
                                'lastBankDate': dataRow.lastBankDate,
                                'lastBankDateColor': dataRow.lastBankDateColor,
                                'lastBankTotal': dataRow.lastBankTotal,
                                'notExpence': dataRow.notExpence,
                                'transFrequencyName': dataRow.transFrequencyName,
                                'updatedBy': dataRow.updatedBy,
                                'mutavArray': dataRow.mutavArray,
                                'isUnion': dataRow.isUnion,
                            },
                        }).then(() => {
                        this.updateRow(false, dataOfRow)
                    }).catch(() => {
                        this.updateRow(false)
                    })
                })
                .catch(() => {
                })
        } else {
            new Api({endpoint: `payments/cfl/${dataOfRow.targetType}/update`}).post(
                {
                    body: {
                        'asmachta': dataOfRow.asmachta,
                        'bank': dataOfRow.bank,
                        'chequeNo': dataOfRow.chequeNo,
                        'companyAccountId': dataOfRow.companyAccountId,
                        'companyId': dataOfRow.companyId,
                        'expence': dataOfRow.expence,
                        'kvuaDateFrom': dataOfRow.kvuaDateFrom,
                        'kvuaDateTill': dataOfRow.kvuaDateTill,
                        'linkId': dataOfRow.linkId,
                        'nigreret': dataOfRow.nigreret,
                        'originalDate': dataOfRow.originalDate,
                        'paymentDesc': dataOfRow.paymentDesc,
                        'pictureLink': dataOfRow.pictureLink,
                        'sourceProgramName': dataOfRow.sourceProgramName,
                        'targetOriginalTotal': dataOfRow.targetOriginalTotal,
                        'targetType': dataOfRow.targetType,
                        'targetTypeId': dataOfRow.targetTypeId,
                        'total': dataOfRow.total,
                        'transDate': dataOfRow.nigreret
                            ? dataOfRow.originalDate
                            : dataOfRow.transDate,
                        'transDesc': dataOfRow.transDesc,
                        'transId': dataOfRow.transId,
                        'transName': dataOfRow.transName,
                        'transTypeId': dataOfRow.transType.transTypeId,
                        'uniItra': dataOfRow.uniItra,
                        'uniItraColor': dataOfRow.uniItraColor,
                    },
                }).then(() => {
                this.updateRow(false, dataOfRow)
            }).catch(() => {
                this.updateRow(false)
            })
        }
    }

    handleCloseCategoriesModal = () => {
        this.setState({
            categoriesModalIsOpen: false,
            categoryItem: null,
            idxCategory: 0,
        })
    }

    handleUpdateTransText = () => {
        let dataOfRow = Object.assign({}, this.state.dataRow)
        if (dataOfRow.transName !== this.state.copyMainDesc) {
            dataOfRow.transName = this.state.copyMainDesc
            this.setState({
                dataRow: dataOfRow,
                editDescModal: false,
            })

            setTimeout(() => {
                if (dataOfRow.targetType === 'BANK_TRANS') {
                    accountCflDataUpdateApi.post({
                        body: {
                            'asmachta': dataOfRow.asmachta,
                            'bank': dataOfRow.bank,
                            'chequeNo': dataOfRow.chequeNo,
                            'companyAccountId': dataOfRow.companyAccountId,
                            'companyId': exampleCompany.isExample
                                ? '856f4212-3f5f-4cfc-b2fb-b283a1da2f7c'
                                : dataOfRow.companyId,
                            'expence': dataOfRow.expence,
                            'kvuaDateFrom': dataOfRow.kvuaDateFrom,
                            'kvuaDateTill': dataOfRow.kvuaDateTill,
                            'linkId': dataOfRow.linkId,
                            'nigreret': dataOfRow.nigreret,
                            'originalDate': dataOfRow.originalDate,
                            'paymentDesc': dataOfRow.paymentDesc,
                            'pictureLink': dataOfRow.pictureLink,
                            'sourceProgramName': dataOfRow.sourceProgramName,
                            'targetOriginalTotal': dataOfRow.targetOriginalTotal,
                            'targetType': dataOfRow.targetType,
                            'targetTypeId': dataOfRow.targetTypeId,
                            'total': dataOfRow.total,
                            'transDate': dataOfRow.nigreret
                                ? dataOfRow.originalDate
                                : dataOfRow.transDate,
                            'transDesc': dataOfRow.transDesc,
                            'transId': dataOfRow.transId,
                            'transName': dataOfRow.transName,
                            'transTypeId': dataOfRow.transType.transTypeId,
                            'uniItra': dataOfRow.uniItra,
                            'uniItraColor': dataOfRow.uniItraColor,
                        },
                    }).then(() => {
                        this.updateRow(false, dataOfRow)
                    }).catch(() => {
                        this.updateRow(false)
                    })
                } else if (dataOfRow.targetType === 'LOAN_TAZRIM' ||
                    dataOfRow.targetType === 'CCARD_TAZRIM' || dataOfRow.targetType ===
                    'SOLEK_TAZRIM') {
                    const body = Object.assign({}, dataOfRow)
                    if (body.mutavArray && !Array.isArray(body.mutavArray)) {
                        body.mutavArray = []
                    }
                    new Api({endpoint: 'cyclic-trans/cfl/single'}).post({
                        body: body,
                    })
                        .then(data => {
                            let dataRow
                            if (data && Array.isArray(data.transes) && data.transes.length >
                                0) {
                                if ('asmachta' in data.transes[0] &&
                                    data.transes[0].asmachta === '') {
                                    data.transes[0].asmachta = null
                                }
                                dataRow = Object.assign(JSON.parse(JSON.stringify(dataOfRow)),
                                    data.transes[0])
                                if (!dataRow.autoUpdateTypeName ||
                                    (dataRow.autoUpdateTypeName && dataRow.autoUpdateTypeName !==
                                        'USER_DEFINED_TOTAL' && dataRow.autoUpdateTypeName !==
                                        'USER_CURRENT_TOTAL')) {
                                    dataRow.autoUpdateTypeName = 'AVG_3_MONTHS'
                                }

                                if (!dataRow.transFrequencyName ||
                                    dataRow.transFrequencyName === '') {
                                    dataRow.transFrequencyName = 'NONE'
                                }
                                if (!dataRow.expirationDate) {
                                    dataRow.expirationDate = AppTimezone.moment().valueOf()
                                    dataRow.endDate = 'none'
                                } else {
                                    dataRow.endDate = 'on'
                                }
                                dataRow.timesValue = 0
                            } else {
                                dataRow = JSON.parse(JSON.stringify(dataOfRow))
                                if (!dataRow.autoUpdateTypeName ||
                                    (dataRow.autoUpdateTypeName && dataRow.autoUpdateTypeName !==
                                        'USER_DEFINED_TOTAL' && dataRow.autoUpdateTypeName !==
                                        'USER_CURRENT_TOTAL')) {
                                    dataRow.autoUpdateTypeName = 'AVG_3_MONTHS'
                                }
                                if (!dataRow.transFrequencyName ||
                                    dataRow.transFrequencyName === '') {
                                    dataRow.transFrequencyName = 'NONE'
                                }
                                if (!dataRow.expirationDate) {
                                    dataRow.expirationDate = AppTimezone.moment().valueOf()
                                    dataRow.endDate = 'none'
                                } else {
                                    dataRow.endDate = 'on'
                                }
                                dataRow.timesValue = 0
                                let targetType = dataRow.targetType
                                if (targetType === 'CYCLIC_TRANS') {
                                    let mutavArray = dataRow.mutavArray
                                    if (mutavArray && Array.isArray(mutavArray)) {
                                        mutavArray = mutavArray.filter(
                                            (item) => item.biziboxMutavId && item.total !== null &&
                                                item.total !== '')
                                    }
                                    if (
                                        !(mutavArray && Array.isArray(mutavArray) &&
                                            mutavArray.length === 1 &&
                                            mutavArray[0].biziboxMutavId !== null) &&
                                        !(mutavArray && Array.isArray(mutavArray) &&
                                            mutavArray.length > 1)
                                    ) {
                                        if (mutavArray !== null && !Array.isArray(mutavArray)) {
                                            dataRow.mutavArray = null
                                        }
                                    }

                                    if (targetType === 'CYCLIC_TRANS' &&
                                        ['MONTH', 'WEEK'].includes(dataRow.transFrequencyName) &&
                                        dataRow.transDate) {
                                        if (dataRow.transFrequencyName === 'WEEK') {
                                            dataRow.frequencyDay = (AppTimezone.moment(
                                                dataRow.transDate).format('dddd')).toUpperCase()
                                        }
                                        if (dataRow.transFrequencyName === 'MONTH') {
                                            dataRow.frequencyDay = AppTimezone.moment(
                                                dataRow.transDate).format('D')
                                        }
                                    }
                                    if (dataRow.transFrequencyName === 'WEEK' &&
                                        dataRow.transDate) {
                                        dataRow.frequencyDay = (AppTimezone.moment(
                                            dataRow.transDate).format('dddd')).toUpperCase()
                                    }
                                    if (dataRow.transFrequencyName === 'MONTH' &&
                                        dataRow.transDate) {
                                        dataRow.frequencyDay = AppTimezone.moment(dataRow.transDate)
                                            .format('D')
                                    }
                                } else {

                                }
                            }
                            new Api(
                                {endpoint: `cyclic-trans/cfl/${dataOfRow.targetType}/update`}).post(
                                {
                                    body: {
                                        'frequencyAutoUpdateTypeName': dataRow.frequencyAutoUpdateTypeName,
                                        'companyAccountId': dataRow.companyAccountId,
                                        'expence': dataRow.expence,
                                        'paymentDesc': dataRow.paymentDesc,
                                        'targetType': dataRow.targetType,
                                        'total': dataRow.total,
                                        'transDate': dataRow.transDate,
                                        'transId': dataRow.transId,
                                        'transName': dataOfRow.transName,
                                        'transTypeId': dataOfRow.transType.transTypeId,
                                        'autoUpdateTypeName': dataRow.autoUpdateTypeName,
                                        'expirationDate': dataRow.expirationDate,
                                        'frequencyDay': dataRow.frequencyDay,
                                        'lastBankDate': dataRow.lastBankDate,
                                        'lastBankDateColor': dataRow.lastBankDateColor,
                                        'lastBankTotal': dataRow.lastBankTotal,
                                        'notExpence': dataRow.notExpence,
                                        'transFrequencyName': dataRow.transFrequencyName,
                                        'updatedBy': dataRow.updatedBy,
                                        'mutavArray': dataRow.mutavArray,
                                        'isUnion': dataRow.isUnion,
                                    },
                                }).then(() => {
                                this.updateRow(false, dataOfRow)
                            }).catch(() => {
                                this.updateRow(false)
                            })
                        })
                        .catch(() => {
                        })
                } else {
                    const balanceLastUpdatedDateAcc = this.selectedAccounts.find(
                        (acc) => acc.companyAccountId === dataOfRow.companyAccountId)
                    if (balanceLastUpdatedDateAcc && dataOfRow.transDate >=
                        balanceLastUpdatedDateAcc.balanceLastUpdatedDate) {
                        new Api(
                            {endpoint: `payments/cfl/${dataOfRow.targetType}/update`}).post(
                            {
                                body: {
                                    'asmachta': dataOfRow.asmachta,
                                    'bank': dataOfRow.bank,
                                    'chequeNo': dataOfRow.chequeNo,
                                    'companyAccountId': dataOfRow.companyAccountId,
                                    'companyId': dataOfRow.companyId,
                                    'expence': dataOfRow.expence,
                                    'kvuaDateFrom': dataOfRow.kvuaDateFrom,
                                    'kvuaDateTill': dataOfRow.kvuaDateTill,
                                    'linkId': dataOfRow.linkId,
                                    'nigreret': dataOfRow.nigreret,
                                    'originalDate': dataOfRow.originalDate,
                                    'paymentDesc': dataOfRow.paymentDesc,
                                    'pictureLink': dataOfRow.pictureLink,
                                    'sourceProgramName': dataOfRow.sourceProgramName,
                                    'targetOriginalTotal': dataOfRow.targetOriginalTotal,
                                    'targetType': dataOfRow.targetType,
                                    'targetTypeId': dataOfRow.targetTypeId,
                                    'total': dataOfRow.total,
                                    'transDate': dataOfRow.nigreret
                                        ? dataOfRow.originalDate
                                        : dataOfRow.transDate,
                                    'transDesc': dataOfRow.transDesc,
                                    'transId': dataOfRow.transId,
                                    'transName': dataOfRow.transName,
                                    'transTypeId': dataOfRow.transType.transTypeId,
                                    'uniItra': dataOfRow.uniItra,
                                    'uniItraColor': dataOfRow.uniItraColor,
                                },
                            }).then(() => {
                            this.updateRow(false, dataOfRow)
                        }).catch(() => {
                            this.updateRow(false)
                        })
                    } else {
                        accountCflDataUpdateApi.post({
                            body: {
                                'asmachta': dataOfRow.asmachta,
                                'bank': dataOfRow.bank,
                                'chequeNo': dataOfRow.chequeNo,
                                'companyAccountId': dataOfRow.companyAccountId,
                                'companyId': exampleCompany.isExample
                                    ? '856f4212-3f5f-4cfc-b2fb-b283a1da2f7c'
                                    : dataOfRow.companyId,
                                'expence': dataOfRow.expence,
                                'kvuaDateFrom': dataOfRow.kvuaDateFrom,
                                'kvuaDateTill': dataOfRow.kvuaDateTill,
                                'linkId': dataOfRow.linkId,
                                'nigreret': dataOfRow.nigreret,
                                'originalDate': dataOfRow.originalDate,
                                'paymentDesc': dataOfRow.paymentDesc,
                                'pictureLink': dataOfRow.pictureLink,
                                'sourceProgramName': dataOfRow.sourceProgramName,
                                'targetOriginalTotal': dataOfRow.targetOriginalTotal,
                                'targetType': dataOfRow.targetType,
                                'targetTypeId': dataOfRow.targetTypeId,
                                'total': dataOfRow.total,
                                'transDate': dataOfRow.nigreret
                                    ? dataOfRow.originalDate
                                    : dataOfRow.transDate,
                                'transDesc': dataOfRow.transDesc,
                                'transId': dataOfRow.transId,
                                'transName': dataOfRow.transName,
                                'transTypeId': dataOfRow.transType.transTypeId,
                                'uniItra': dataOfRow.uniItra,
                                'uniItraColor': dataOfRow.uniItraColor,
                            },
                        }).then(() => {
                            this.updateRow(false, dataOfRow)
                        }).catch(() => {
                            this.updateRow(false)
                        })
                    }
                }
            }, 10)
        } else {
            this.setState({editDescModal: false})
        }
    }

    openActionSheet = () => {
        this.bottomActionSheet.show(() => {
            // console.log('callback - show')
        })
    }

    onChange = (value, index, values) => {
        // console.log(values)
        this.setState({selectedItems: values})
    }

    onItemPress = (value) => {
        let dataRow = Object.assign({}, this.state.dataRow)

        if (value === 'edit') {
            if (dataRow.targetType === 'SOLEK_TAZRIM') {
                this.getUnionDet()
            } else {
                this.handlePopRowEditsModal(dataRow)
            }
        } else if (value === 'delete') {
            if (dataRow.targetType === 'SOLEK_TAZRIM') {
                this.getUnionDet()
            } else {
                this.removeItem(this.state.dataRow, false)
            }
        } else if (value === 'deleteAll') {
            if (dataRow.targetType === 'SOLEK_TAZRIM') {
                this.getUnionDet()
            } else {
                this.removeItem(this.state.dataRow, true)
            }
        } else if (value === 'deleteOnly') {
            if (dataRow.targetType === 'SOLEK_TAZRIM') {
                this.getUnionDet()
            } else {
                this.removeItem(this.state.dataRow, false)
            }
        }
        this.bottomActionSheet.hide();
    }

    getUnionDet = () => {
        this.setState({
            modalGetUnionDet: true,
        })
        let dataRow = Object.assign({}, this.state.dataRow)
        const param = {
            companyAccountId: dataRow.companyAccountId,
            transDate: dataRow.transDate,
            unionId: dataRow.unionId,
        }
        getUnionDetApi.post({
            body: param,
        }).then((modalGetUnionDet) => {
            this.setState({
                modalGetUnionDet,
            })
        })
    }
    hideModalGetUnionDet = () => {
        this.setState({
            modalGetUnionDet: false,
        })
    }

    handlePopRowEditsFromModal = (params) => () => {
        this.hideModalGetUnionDet()
        this.handlePopRowEditsModal(params)
    }

    removeItemFromModal = (...params) => () => {
        this.hideModalGetUnionDet()
        this.handleRemoveRowModalCb(params[0], params[1])
    }

    showIconRef(type) {
        if (type === 'CYCLIC_TRANS' ||
            type === 'DIRECTD' ||
            type === 'CCARD_TAZRIM' ||
            type === 'SOLEK_TAZRIM' ||
            type === 'CASH' ||
            type === 'LOAN_TAZRIM'
        ) {
            return true
        }
        return false
    }

    handleCreateBankTransCategory = (transTypeName) => {
        const {currentCompanyId} = this.props
        return createAccountCflTransTypeApi.post({
            body: {
                'transTypeId': null,
                transTypeName,
                companyId: currentCompanyId,
            },
        })
    }
    handleRemoveBankTransCategory = (transTypeId) => {
        const {currentCompanyId} = this.props
        return removeAccountCflTransTypeApi.post({
            body: {
                transTypeId,
                companyId: currentCompanyId,
            },
        })
    }
    getDetails = () => {
        const {currentCompanyId, accounts} = this.props
        const {dataRow} = this.state
        this.setState({inProgressDetails: true})

        if (dataRow.pictureLink) {
            const account = dataRow ? accounts.find(
                a => a.companyAccountId === dataRow.companyAccountId) : null
            return accountCflCheckDetailsApi.post({
                body: {
                    companyAccountId: dataRow.companyAccountId,
                    folderName: `${account.bankId}${account.bankSnifId}${account.bankAccountId}`,
                    pictureLink: dataRow.pictureLink,
                    bankTransId: dataRow.transId,
                },
            })
                .then(details => {
                    this.setState({
                        details,
                        inProgressDetails: false,
                    })
                })
                .catch(() => this.setState({inProgressDetails: false}))
        } else if (dataRow.targetType === 'CYCLIC_TRANS' && dataRow.unionId !==
            null) {
            return cashFlowUnionBankDetApi.post({
                body: {
                    'companyId': currentCompanyId,
                    'dateFrom': dataRow.kvuaDateFrom,
                    'transId': dataRow.transId,
                },
            })
                .then(res => {
                    let mutavArray = res
                    if (mutavArray && Array.isArray(mutavArray)) {
                        mutavArray = mutavArray.filter(
                            (item) => item.biziboxMutavId && item.total !== null &&
                                item.total !== '')
                    }
                    this.setState({
                        details: mutavArray,
                        inProgressDetails: false,
                    })
                })
                .catch(() => this.setState({inProgressDetails: false}))
        }
    }

    closeUpdateTypePopup = () => {
        this.setState({
            updateTypePopup: false,
        })
    }

    handleTransCategory = (transType) => () => {
        let updateTypePopup = Object.assign({}, this.state.updateTypePopup)
        updateTypePopup.updateType = transType
        this.setState({
            updateTypePopup,
        })
    }
    updateTypeOfTrans = () => {
        const {updateTypePopup} = this.state
        return mutavCategoryUpdateApi.post({
            body: {
                'companyId': exampleCompany.isExample
                    ? '856f4212-3f5f-4cfc-b2fb-b283a1da2f7c'
                    : this.props.currentCompanyId,
                'biziboxMutavId': updateTypePopup.biziboxMutavId,
                'transTypeId': updateTypePopup.transTypeId,
                'updateType': updateTypePopup.updateType,
            },
        }).then(() => {
            this.setState({
                categoryItem: null,
                bankTransIdOpened: updateTypePopup.transId,
                updateTypePopup: false,
            })
            setTimeout(() => {
                this.getScreenData()
            }, 50)
        })
    }


    render() {
        const {
            cashFlowDetailsData,
            cashFlowAggregatedData,
            t,
            accounts,
            isRtl,
            accountGroups,
            currentCompanyId,
            navigation,
            route,
            insets,
        } = this.props
        const {
            categories,
            selectedAccountIds,
            selectedGroup,
            accountsModalIsOpen,
            dateTillTimestamp,
            dateFromTimestamp,
            headerMaxHeight,
            alertYPosition,
            alertDetailsIsOpen,
            calendarModalIsOpen,
            isLayoutComplete,
            openModalCreatePayments,
            dataTypePayments,
            currentSelectedAccountId,
            isHeaderChartSliderPanEnable,
            removeRowModalOpen,
            rowInfo,
            editRowModalOpen,
            itemUpdate,
            scrollAnim,
            changeScreenModeInProgress,
            selectedIndex,
            accountBalanceChartDataState,
            cashFlowAggregatedDataStateArr,
            bankTrans,
            queryStatus,
            categoriesMatchCopy,
            payListCopy,
            categoriesMatchModal,
            payListModal,
            isSearchOpen,
            payList,
            categoriesMatch,
            showGraph,
            bankTransGraphHova,
            bankTransGraphZchut,
            datesGraphList,
            monthYear,
            isDefDates,
            currentOpenItemIndex,
            dataRow,
            inProgressSnap,
            editDescModal,
            copyMainDescValid,
            copyMainDesc,
            modalGetUnionDet,
            categoriesModalIsOpen,
            categoryItem,
            idxCategory,
            inProgressDetails,
            details,
            updateTypePopup,
            contentH,
        } = this.state

        if (!isLayoutComplete) {
            return <Loader/>
        }
        let payListArr = []
        let categoriesMatchArr = []
        let lenCategoriesMatchCopy = 0
        let lenPayListCopy = 0
        if (!this.screenSwitchState) {
            payListArr = payList.filter((it) => it.press === true)
            categoriesMatchArr = categoriesMatch.filter((it) => it.press === true)
            lenPayListCopy = payListCopy.filter((it) => it.press === true).length
            lenCategoriesMatchCopy = categoriesMatchCopy.filter(
                (it) => it.press === true).length
        }


        // //console.log(cashFlowDetailsData,
        //   cashFlowAggregatedData)
        const alertState = this.headerAlertState
        const hasData = this.screenSwitchState
            ? ((cashFlowAggregatedData &&
                !isEmpty(cashFlowAggregatedData.accountTransactions)))
            : ((cashFlowDetailsData && cashFlowDetailsData.cashFlowDetails &&
                cashFlowDetailsData.cashFlowDetails.length > 0))

        let cashFlowDetailsList = cashFlowDetailsData
        if (cashFlowDetailsData && cashFlowDetailsData.cashFlowDetails &&
            cashFlowDetailsData.cashFlowDetails.length) {
            cashFlowDetailsList = cashFlowDetailsData.cashFlowDetails
        } else {
            cashFlowDetailsList = []
        }
        const total = dataRow ? getFormattedValueArray(dataRow.total) : null
        const numberStyle = dataRow ? cs(dataRow.expence, [
            {
                fontFamily: fonts.semiBold,
            }, {color: colors.green4}], {color: colors.red2}) : {}
        let totalModal = [0, 0]
        if (modalGetUnionDet && modalGetUnionDet.length) {
            totalModal = getFormattedValueArray(
                modalGetUnionDet.reduce((memo, val) => {
                    return memo + val.total
                }, 0))
        }
        const account = dataRow ? accounts.find(
            a => a.companyAccountId === dataRow.companyAccountId) : null
        let textCategory = false
        if (details && details.length > 0) {
            const transTypeIdCategory = [...new Set(details.map(x => x.transTypeId))]
            if (transTypeIdCategory.length > 1) {
                textCategory = 'קטגוריות שונות'
            }
        }
        let deletedItems = false
        let editDesc = false
        let editBtn = false
        let editCategory = false

        if (dataRow) {
            if (dataRow.targetType === 'CYCLIC_TRANS' ||
                dataRow.targetType === 'DIRECTD' ||
                dataRow.targetType === 'CCARD_TAZRIM' ||
                dataRow.targetType === 'SOLEK_TAZRIM' ||
                dataRow.targetType === 'CASH' ||
                dataRow.targetType === 'LOAN_TAZRIM'
            ) {
                deletedItems = true
            }

            if (dataRow.targetType === 'CHEQUE' ||
                dataRow.targetType === 'BANK_CHEQUE' ||
                dataRow.targetType === 'ERP_CHEQUE' ||
                dataRow.targetType === 'OTHER' ||
                dataRow.targetType === 'WIRE_TRANSFER' ||
                dataRow.targetType === 'BANK_TRANS' ||
                // (dataRow.targetType === 'CYCLIC_TRANS' && !dataRow.unionId) ||
                dataRow.targetType === 'DIRECTD' ||
                dataRow.targetType === 'CASH' ||
                dataRow.targetType === 'LOAN_TAZRIM' ||
                dataRow.targetType === 'CCARD_TAZRIM'
            ) {
                editDesc = true
            }

            if (dataRow.targetType !== 'BANK_TRANS'

            ) {
                editBtn = true
            }

            if (dataRow.targetType === 'CHEQUE' ||
                dataRow.targetType === 'BANK_CHEQUE' ||
                dataRow.targetType === 'ERP_CHEQUE' ||
                dataRow.targetType === 'OTHER' ||
                dataRow.targetType === 'WIRE_TRANSFER' ||
                dataRow.targetType === 'BANK_TRANS' ||
                dataRow.targetType === 'LOAN_TAZRIM' ||
                dataRow.targetType === 'CCARD_TAZRIM' ||
                dataRow.targetType === 'SOLEK_TAZRIM'
            ) {
                editCategory = true
            }

            if (dataRow && dataRow.paymentDesc === 'Checks' && dataRow.pictureLink &&
                dataRow.pictureLink !== '00000000-0000-0000-0000-000000000000' &&
                dataRow.pictureLink !== null) {
                editCategory = false
            }
        }
        // StatusBar.setBarStyle((IS_IOS || currentOpenItemIndex !== null)
        //     ? 'dark-content'
        //     : 'light-content', true)

        const actionItems = {
            deletedItems: [
                {
                    title: 'עריכה',
                    iconName: 'edit-icon',
                    onPress: (value) => {
                        console.log('עריכה נבחרה');
                    }
                },
                {
                    title: 'עריכה',
                    iconName: 'edit-icon',
                    onPress: (value) => {
                        console.log('עריכה נבחרה');
                    }
                },
                {
                    title: 'עריכה',
                    iconName: 'edit-icon',
                    onPress: (value) => {
                        console.log('עריכה נבחרה');
                    }
                },
                {
                    title: 'עריכה',
                    iconName: 'edit-icon',
                    onPress: (value) => {
                        console.log('עריכה נבחרה');
                    }
                },
            ]
        }


        return (
            <Fragment>
                <View style={[
                    styles.fill, {
                        overflow: 'hidden',
                        flex: 1,
                        backgroundColor: (changeScreenModeInProgress ||
                            (isSearchOpen && !this.screenSwitchState))
                            ? '#ffffff'
                            : colors.blue32,
                    }]}>
                    <AlertsTrial navigation={navigation} refresh={this.refresh}
                                 updateToken={this.props.globalParams.updateToken}/>

                    {(this.isLoader) && (<Loader overlay
                                                 containerStyle={{backgroundColor: colors.white}}/>)}

                    <Fragment>
                        <DataList
                            navigation={this.props.navigation}
                            currentOpenItemIndex={currentOpenItemIndex}
                            openBottomSheet={this.openBottomSheet}
                            loaderProgress={this.isLoader}
                            cashFlowAggregatedDataStateArr={cashFlowAggregatedDataStateArr || []}
                            scrollAnim={scrollAnim}
                            goToMatch={this.goToMatch}
                            reload={this.getScreenData}
                            selectedAccountIds={selectedAccountIds}
                            removeItem={this.handleRemoveRowModalCb}
                            handleGetOneAggregateDataPerDay={this.handleGetOneAggregateDataPerDay}
                            isRtl={isRtl}
                            handlePopRowEditsModal={this.handlePopRowEditsModal}
                            itemUpdate={itemUpdate}
                            updateRow={this.updateRow}
                            hasData={hasData}
                            currentCompanyId={currentCompanyId}
                            accounts={accounts}
                            categories={categories}
                            scrollEnabled={!alertDetailsIsOpen}
                            cashFlowDetailsData={cashFlowDetailsList}
                            headerMaxHeight={headerMaxHeight}
                            cashFlowAggregatedData={cashFlowAggregatedData}
                            companyId={currentCompanyId}
                            isHeaderChartSliderPanEnable={isHeaderChartSliderPanEnable}
                            onMoveHeaderSlider={this.handleMoveHeaderSlider}
                            onNextAccount={this.selectNextAccount}
                            onPreviousAccount={this.selectPreviousAccount}
                            refresh={this.refresh}
                            inProgress={changeScreenModeInProgress}
                            onIndexChanged={this.onIndexChanged}
                            dateFromTimestamp={dateFromTimestamp}
                            dateTillTimestamp={dateTillTimestamp}
                            selectedIndex={selectedIndex}
                            selectedGroup={selectedGroup}
                            dataAlertHeader={this.screenSwitchState
                                ? cashFlowAggregatedData
                                : cashFlowDetailsData}
                            headerScrollDistance={this.handleSetHeaderHeight}
                            alertState={this.headerAlertState}
                            onSetScrollPosition={this.handleSetScrollPosition}
                            accountBalanceChartDataState={accountBalanceChartDataState}
                            hasAlert={this.hasHeaderAlert}
                            screenSwitchState={this.screenSwitchState}
                            selectedAccounts={this.selectedAccounts}
                            selectedDeviantAccounts={this.selectedDeviantAccounts}
                            selectedNotUpdatedAccounts={this.selectedNotUpdatedAccounts}
                            scrollY={this.scrollY}
                            alertYPosition={alertYPosition}
                            accountGroups={accountGroups}
                            currentSelectedAccountId={currentSelectedAccountId}
                            currentAccountIndex={this.currentAccountIndex}
                            hasNextAccount={this.hasNextAccount}
                            hasPreviousAccount={this.hasPreviousAccount}
                            onOpenAccountsModal={this.handleOpenAccountsModal}
                            onSelectAccount={this.handleForceSelectAccount}
                            onToggleAlertDetails={this.handleToggleAlertDetails}
                            onToggleCalendar={this.handleOpenCalendarModal}
                            onChangeScreenMode={this.handleChangeScreenMode}
                            onSetHeaderHeight={this.handleSetHeaderHeight}
                            onSetAlertPosition={this.handleSetAlertPosition}
                            headerMinHeight={this.headerMinHeight}
                            headerChartX={this.headerChartX}
                            bankTransNotExist={this.hasDataFilter}
                            openGraph={this.openGraph}
                            isSearchOpen={isSearchOpen}
                            queryStatus={queryStatus}
                            bankTrans={bankTrans}
                        />
                        <CashFlowHeader
                            isDefDates={isDefDates}
                            isSearchOpenState={isSearchOpen}
                            handleDeletePays={this.handleDeletePays}
                            handleDeleteCategory={this.handleDeleteCategory}
                            payListCopy={payListArr}
                            categoriesMatchCopy={categoriesMatchArr}
                            handleModalTypes={this.handleModalTypes}
                            isSearchOpen={this.isSearchOpen}
                            searchQuery={this.searchQuery}
                            queryStatus={queryStatus}
                            scrollAnim={scrollAnim}
                            isRtl={isRtl}
                            dateFromTimestamp={dateFromTimestamp}
                            dateTillTimestamp={dateTillTimestamp}
                            screenSwitchState={this.screenSwitchState}
                            selectedAccounts={this.selectedAccounts}
                            selectedDeviantAccounts={this.selectedDeviantAccounts}
                            selectedNotUpdatedAccounts={this.selectedNotUpdatedAccounts}
                            hasData={hasData}
                            hasAlert={this.hasHeaderAlert}
                            accountGroups={accountGroups}
                            selectedGroup={selectedGroup}
                            headerScrollDistance={this.headerScrollDistance}
                            onOpenAccountsModal={this.handleOpenAccountsModal}
                            onToggleCalendar={this.handleOpenCalendarModal}
                            onSetHeaderHeight={this.handleSetHeaderHeight}
                        />

                        {alertDetailsIsOpen && (
                            <AccountAlertDetails
                                alertState={alertState}
                                isRtl={isRtl}
                                top={alertYPosition + 75}
                                accounts={this.selectedDeviantAccounts &&
                                this.selectedDeviantAccounts.length
                                    ? this.selectedDeviantAccounts
                                    : this.selectedHarigaDatetAccountsAll}
                                onSelectAccount={this.handleForceSelectAccount}
                            />
                        )}

                        {accountsModalIsOpen && (accounts && accounts.length > 1) && (
                            <AccountsModal
                                isOpen
                                isRtl={isRtl}
                                accountGroups={accountGroups}
                                onClose={this.handleCloseSelectedAccounts}
                                onSubmit={this.handleApplySelectedAccounts}
                                onSelectAccounts={this.handleSelectAccounts}
                                selectedAccountIds={selectedAccountIds}
                                selectedGroup={selectedGroup}
                            />
                        )}

                        {calendarModalIsOpen && (
                            <CashFlowCalendarModal
                                minDate={this.minOldestTransDateInSelectedAccounts()}
                                isOpen
                                t={t}
                                isRtl={isRtl}
                                onClose={this.handleCloseCalendarModal}
                                balanceLastUpdatedDate={this.selectedAccounts.length > 0
                                    ? this.selectedAccounts[0].balanceLastUpdatedDate
                                    : AppTimezone.moment().valueOf()}
                                dateFromTimestamp={dateFromTimestamp}
                                dateTillTimestamp={dateTillTimestamp}
                                onSetDates={this.handleSetDates}
                            />
                        )}

                        {openModalCreatePayments && (
                            <CreatePayment
                                route={route}
                                categories={categories}
                                updateRow={this.getScreenData}
                                navigation={navigation}
                                accounts={accounts}
                                selectedAccountIds={selectedAccountIds}
                                currentCompanyId={currentCompanyId}
                                closeModalCreatePayments={this.closeModalCreatePayments}
                                dataTypePayments={dataTypePayments}/>)}

                        {removeRowModalOpen && (
                            <RemoveRowModal
                                setModalVisible={this.handleRemoveRowModalCb}
                                isRtl={isRtl}
                                item={rowInfo}
                                removeItem={this.removeItem}
                            />
                        )}

                        {editRowModalOpen && (
                            <EditRowModal
                                categories={categories}
                                screen={'CashFlowScreen'}
                                currentCompanyId={currentCompanyId}
                                accounts={accounts}
                                dataOfRow={rowInfo}
                                updateRow={this.updateRow}
                            />
                        )}

                        {(categoriesMatchModal) && (
                            <View style={__inlineStyles.su5xe1b}>

                                <TouchableOpacity style={__inlineStyles.smrqzy8}
                                                  onPress={this.handleCancelSaveCategories}/>

                                <View style={__inlineStyles.s1r2dmmh}>
                                    <View style={{
                                        flexDirection: 'row-reverse',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 8,
                                        paddingHorizontal: 15,
                                        paddingBottom: 5,
                                        backgroundColor: 'white',
                                        borderTopLeftRadius: 12,
                                        borderTopRightRadius: 12,
                                        // shadowColor: '#000000',
                                        // shadowOpacity: 0.1,
                                        // shadowOffset: { width: 0, height: 4 },
                                        // elevation: 4,
                                    }}>
                                        <View>
                                            <TouchableOpacity
                                                hitSlop={{
                                                    top: 20,
                                                    bottom: 20,
                                                    left: 20,
                                                    right: 20,
                                                }}
                                                onPress={this.handleSaveCategories}>
                                                <Text style={{
                                                    color: '#2aa1d9',
                                                    fontSize: sp(15),
                                                    fontFamily: fonts.regular,
                                                }}>
                                                    {'שמירה'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                        <View>
                                            <Text style={{
                                                color: '#022258',
                                                fontSize: sp(16),
                                                fontFamily: fonts.regular,
                                            }}>
                                                {'סינון לפי קטגוריה'}
                                            </Text>
                                        </View>
                                        <View style={__inlineStyles.s18tm2po}>
                                            <TouchableOpacity
                                                activeOpacity={(lenCategoriesMatchCopy > 0) ? 0.2 : 1}
                                                hitSlop={{
                                                    top: 20,
                                                    bottom: 20,
                                                    left: 20,
                                                    right: 20,
                                                }}
                                                onPress={this.handleRemoveAllCategories}>
                                                <Text style={{
                                                    color: lenCategoriesMatchCopy > 0
                                                        ? '#2aa1d9'
                                                        : '#c2c3c3',
                                                    fontSize: sp(15),
                                                    fontFamily: fonts.regular,
                                                }}>
                                                    {'הסר הכל'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <ScrollView
                                        style={__inlineStyles.sqzwupv}
                                        contentContainerStyle={{
                                            marginHorizontal: 15,
                                        }}
                                    >
                                        {categoriesMatchCopy.length > 0 &&
                                            this.divideList(categoriesMatchCopy).map((gr, i) => {
                                                return (
                                                    <View key={i.toString()}
                                                          style={{
                                                              height: 77,
                                                              marginBottom: 15,
                                                              flex: 1,
                                                              width: '100%',
                                                              alignSelf: 'center',
                                                              alignItems: 'center',
                                                              alignContent: 'center',
                                                              justifyContent: 'space-between',
                                                              flexDirection: (isRtl) ? 'row-reverse' : 'row',
                                                          }}>
                                                        {
                                                            gr.map((f, i1) => {
                                                                if (f.press !== null) {
                                                                    return (
                                                                        <TouchableOpacity key={i1.toString()}
                                                                                          onPress={this.handleToggleCategory(
                                                                                              f)}
                                                                                          style={{
                                                                                              flexDirection: 'column',
                                                                                              alignSelf: 'center',
                                                                                              justifyContent: 'center',
                                                                                              alignItems: 'center',
                                                                                              alignContent: 'center',
                                                                                              height: 77,
                                                                                              width: 82,
                                                                                              borderWidth: 1,
                                                                                              borderColor: f.press
                                                                                                  ? '#11cab1'
                                                                                                  : '#0c2b5f',
                                                                                              borderRadius: 5,
                                                                                              backgroundColor: f.press
                                                                                                  ? '#11cab1'
                                                                                                  : 'white',
                                                                                          }}>
                                                                            <View style={{}}>
                                                                                <CustomIcon
                                                                                    name={getTransCategoryIcon(f.iconType)}
                                                                                    size={30}
                                                                                    color={f.press ? 'white' : '#022258'}/>
                                                                            </View>
                                                                            <Text
                                                                                style={{
                                                                                    paddingTop: 8,
                                                                                    fontSize: sp(14),
                                                                                    fontFamily: fonts.regular,
                                                                                    color: f.press ? 'white' : '#022258',
                                                                                }}
                                                                                numberOfLines={1}
                                                                                ellipsizeMode="tail">
                                                                                {f.transTypeName}
                                                                            </Text>
                                                                        </TouchableOpacity>
                                                                    )
                                                                } else {
                                                                    return (
                                                                        <View key={i1.toString()}
                                                                              style={__inlineStyles.svz9krp}/>
                                                                    )
                                                                }
                                                            })
                                                        }
                                                    </View>
                                                )
                                            })}
                                    </ScrollView>
                                </View>
                            </View>
                        )}

                        {(payListModal) && (
                            <View style={__inlineStyles.su5xe1b}>

                                <TouchableOpacity style={__inlineStyles.smrqzy8} onPress={this.handleCancelSavePays}/>

                                <View style={__inlineStyles.s1r2dmmh}>
                                    <View style={{
                                        flexDirection: 'row-reverse',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 8,
                                        paddingHorizontal: 15,
                                        paddingBottom: 5,
                                        backgroundColor: 'white',
                                        borderTopLeftRadius: 12,
                                        borderTopRightRadius: 12,
                                        // shadowColor: '#000000',
                                        // shadowOpacity: 0.1,
                                        // shadowOffset: { width: 0, height: 4 },
                                        // elevation: 4,
                                    }}>
                                        <View>
                                            <TouchableOpacity
                                                hitSlop={{
                                                    top: 20,
                                                    bottom: 20,
                                                    left: 20,
                                                    right: 20,
                                                }}
                                                onPress={this.handleSavePays}>
                                                <Text style={{
                                                    color: '#2aa1d9',
                                                    fontSize: sp(15),
                                                    fontFamily: fonts.regular,
                                                }}>
                                                    {'שמירה'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                        <View>
                                            <Text style={{
                                                color: '#022258',
                                                fontSize: sp(16),
                                                fontFamily: fonts.regular,
                                            }}>
                                                {'סינון לפי סוג תשלום'}
                                            </Text>
                                        </View>
                                        <View style={__inlineStyles.s18tm2po}>
                                            <TouchableOpacity
                                                activeOpacity={(lenPayListCopy > 0) ? 0.2 : 1}
                                                hitSlop={{
                                                    top: 20,
                                                    bottom: 20,
                                                    left: 20,
                                                    right: 20,
                                                }}
                                                onPress={this.handleRemoveAllPays}>
                                                <Text style={{
                                                    color: lenPayListCopy > 0 ? '#2aa1d9' : '#c2c3c3',
                                                    fontSize: sp(15),
                                                    fontFamily: fonts.regular,
                                                }}>
                                                    {'הסר הכל'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <ScrollView
                                        style={__inlineStyles.sqzwupv}
                                        contentContainerStyle={{
                                            marginHorizontal: 15,
                                        }}
                                    >
                                        {payListCopy.length > 0 &&
                                            this.divideList(payListCopy).map((gr, i) => {
                                                return (
                                                    <View key={i.toString()}
                                                          style={{
                                                              height: 77,
                                                              marginBottom: 15,
                                                              flex: 1,
                                                              width: '100%',
                                                              alignSelf: 'center',
                                                              alignItems: 'center',
                                                              alignContent: 'center',
                                                              justifyContent: 'space-between',
                                                              flexDirection: (isRtl) ? 'row-reverse' : 'row',
                                                          }}>
                                                        {
                                                            gr.map((f, i1) => {
                                                                if (f.press !== null) {
                                                                    return (
                                                                        <TouchableOpacity key={i1.toString()}
                                                                                          onPress={this.handleTogglePays(
                                                                                              f)}
                                                                                          style={{
                                                                                              flexDirection: 'column',
                                                                                              alignSelf: 'center',
                                                                                              justifyContent: 'center',
                                                                                              alignItems: 'center',
                                                                                              alignContent: 'center',
                                                                                              height: 77,
                                                                                              width: 82,
                                                                                              borderWidth: 1,
                                                                                              borderColor: f.press
                                                                                                  ? '#11cab1'
                                                                                                  : '#0c2b5f',
                                                                                              borderRadius: 5,
                                                                                              backgroundColor: f.press
                                                                                                  ? '#11cab1'
                                                                                                  : 'white',
                                                                                          }}>
                                                                            <View style={{}}>
                                                                                <CustomIcon
                                                                                    name={getBankTransIcon(f.id)}
                                                                                    size={30}
                                                                                    color={f.press ? 'white' : '#022258'}/>
                                                                            </View>
                                                                            <Text
                                                                                style={{
                                                                                    paddingTop: 8,
                                                                                    fontSize: sp(14),
                                                                                    fontFamily: fonts.regular,
                                                                                    color: f.press ? 'white' : '#022258',
                                                                                }}
                                                                                numberOfLines={1}
                                                                                ellipsizeMode="tail">
                                                                                {(this.props.searchkey &&
                                                                                this.props.searchkey.length > 0 &&
                                                                                this.props.searchkey.find(
                                                                                    (it) => it.paymentDescription === f.id)
                                                                                    ? this.props.searchkey.find(
                                                                                        (it) => it.paymentDescription ===
                                                                                            f.id).name
                                                                                    : '')}
                                                                            </Text>
                                                                        </TouchableOpacity>
                                                                    )
                                                                } else {
                                                                    return (
                                                                        <View key={i1.toString()}
                                                                              style={__inlineStyles.svz9krp}/>
                                                                    )
                                                                }
                                                            })
                                                        }
                                                    </View>
                                                )
                                            })}
                                    </ScrollView>
                                </View>
                            </View>
                        )}

                        <ModalWrap
                            title={'תצוגת גרף'}
                            onRightPress={this.closeGraph}
                            rightText={'ביטול'}
                            animationType="slide"
                            hardwareAccelerated={true}
                            renderToHardwareTextureAndroid={true}
                            needsOffscreenAlphaCompositing={true}
                            visible={showGraph}
                            onRequestClose={() => {
                            }}
                        >
                            <View style={__inlineStyles.s8p1t9a}>
                                <RotatedChartBlock
                                    bankTransGraphZchut={bankTransGraphZchut}
                                    bankTransGraphHova={bankTransGraphHova}
                                    monthYear={monthYear}
                                    datesGraphList={datesGraphList}
                                    colors={colors}
                                    sp={sp}
                                    checkIfK={(n) => this.checkIfK(n)}
                                />
                            </View>
                        </ModalWrap>


                        <Modal
                            animationType="slide"
                            transparent={false}
                            visible={editDescModal}>
                            <SafeAreaView style={__inlineStyles.s1kuhuvi}>
                                <View style={__inlineStyles.s1m7o2f0}>
                                    <View style={__inlineStyles.sm3e211}>
                                        <View style={cs(
                                            !isRtl,
                                            [
                                                {
                                                    height: 50,
                                                    flexDirection: 'row',
                                                    alignContent: 'center',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                }],
                                            commonStyles.rowReverse,
                                        )}>
                                            <View style={__inlineStyles.s1v1y9co}>
                                                <TouchableOpacity onPress={this.handleToggleEditDesc}>
                                                    <Icon
                                                        name="close"
                                                        type="material-community"
                                                        size={20}
                                                        color={'#022258'}
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                            <View style={{
                                                alignSelf: 'center',
                                                opacity: (copyMainDescValid === true &&
                                                    copyMainDesc.length > 0) ? 1 : 0.3,
                                            }}>
                                                <TouchableOpacity
                                                    activeOpacity={(copyMainDescValid === true &&
                                                        copyMainDesc.length > 0) ? 0.2 : 1}
                                                    onPress={(copyMainDescValid === true &&
                                                        copyMainDesc.length > 0)
                                                        ? this.handleUpdateTransText
                                                        : null}>
                                                    <Text style={{
                                                        fontSize: sp(16),
                                                        color: '#022258',
                                                        fontFamily: fonts.semiBold,
                                                    }}>{'אישור'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                    <KeyboardAwareScrollView
                                        enableOnAndroid
                                        keyboardShouldPersistTaps="always"
                                        contentContainerStyle={{
                                            width: '100%',
                                            marginTop: 0,
                                            marginBottom: 0,
                                            flexGrow: 1,
                                            alignItems: 'center',
                                            alignSelf: 'center',
                                            alignContent: 'center',
                                        }}
                                        style={__inlineStyles.s1sc8uxq}>
                                        <View>
                                            <View style={[
                                                commonStyles.row, {
                                                    flex: 1,
                                                    width: '100%',
                                                    marginBottom: 8,
                                                    backgroundColor: '#ffffff',
                                                    borderColor: colors.red,
                                                    borderWidth: (copyMainDescValid) ? 0 : 1,
                                                    paddingHorizontal: 10,
                                                }]}>
                                                <TextInput
                                                    autoFocus
                                                    editable
                                                    autoCorrect={false}
                                                    autoCapitalize="sentences"
                                                    returnKeyType="done"
                                                    keyboardType="default"
                                                    multiline
                                                    placeholder={'תיאור התנועה'}
                                                    placeholderTextColor="#a7a3a3"
                                                    numberOfLines={12}
                                                    underlineColorAndroid="transparent"
                                                    style={[
                                                        {
                                                            textAlign: 'right',
                                                            color: '#022258',
                                                            fontSize: sp(20),
                                                            width: '100%',
                                                            height: 300,
                                                            textAlignVertical: 'top',
                                                        }, commonStyles.regularFont]}
                                                    onChangeText={this.handleUpdateFields('copyMainDesc')}
                                                    onEndEditing={(e) => {
                                                        this.setState({
                                                            copyMainDesc: e.nativeEvent.text.toString()
                                                                .replace(getEmoji(), '')
                                                                .replace(/\n/g, ''),
                                                        })
                                                        this.handleUpdateFieldValid('copyMainDescValid')(e)
                                                    }}
                                                    onBlur={this.handleUpdateFieldValid(
                                                        'copyMainDescValid')}
                                                    value={copyMainDesc}
                                                />
                                            </View>
                                        </View>
                                    </KeyboardAwareScrollView>
                                </View>
                            </SafeAreaView>
                        </Modal>

                        <Modal
                            animationType="slide"
                            transparent={false}
                            visible={modalGetUnionDet !== false}
                            onRequestClose={() => {
                                // //console.log('Modal has been closed.')
                            }}>
                            <SafeAreaView style={__inlineStyles.s1kuhuvi}>
                                <View style={__inlineStyles.s8p1t9a}>
                                    <View style={__inlineStyles.s1o3utfg}>
                                        <View style={cs(
                                            !isRtl,
                                            [
                                                styles.container, {
                                                flex: 1,
                                                flexDirection: 'row',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }],
                                            commonStyles.rowReverse,
                                        )}>
                                            <View/>
                                            <View style={__inlineStyles.s11t6rey}>
                                                <Text
                                                    style={{
                                                        fontSize: sp(20),
                                                        color: '#ffffff',
                                                        fontFamily: fonts.semiBold,
                                                    }}>
                                                    {'פירוט תנועות סליקה'}
                                                </Text>
                                            </View>
                                            <View>
                                                <TouchableOpacity onPress={this.hideModalGetUnionDet}>
                                                    <View style={__inlineStyles.s1jvsn67}>
                                                        <Icon name="chevron-right" size={30}
                                                              color={colors.white}/>
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={__inlineStyles.ssm05oz}>
                                        <ScrollView>
                                            <Text style={{
                                                marginTop: 10,
                                                fontSize: sp(16),
                                                color: '#022258',
                                                fontFamily: fonts.bold,
                                                textAlign: 'center',
                                            }}>{'הסליקה הצפוייה מורכבת מסכום המותגים הבאים.'}</Text>

                                            {dataRow && dataRow.canChangeZefi && (
                                                <Fragment>
                                                    <Text style={{
                                                        fontSize: sp(16),
                                                        color: '#022258',
                                                        fontFamily: fonts.semiBold,
                                                        textAlign: 'center',
                                                    }}>{'על מנת לדייק בסכום לתזרים ניתן לערוך'}</Text>
                                                    <Text style={{
                                                        fontSize: sp(16),
                                                        color: '#022258',
                                                        fontFamily: fonts.semiBold,
                                                        textAlign: 'center',
                                                        marginBottom: 10,
                                                    }}>{'או למחוק כל מותג בנפרד'}</Text>
                                                </Fragment>
                                            )}

                                            <View style={__inlineStyles.s7j1214}>
                                                <View style={__inlineStyles.sstwtk9}/>
                                                <View style={__inlineStyles.s15dus71}>
                                                    <Text style={{
                                                        fontSize: sp(16.5),
                                                        color: '#022258',
                                                        fontFamily: fonts.bold,
                                                        textAlign: 'right',
                                                    }}>{'מותג'}</Text>
                                                </View>
                                                <View style={__inlineStyles.s15du90f}>
                                                    <Text style={{
                                                        fontSize: sp(16.5),
                                                        color: '#022258',
                                                        fontFamily: fonts.bold,
                                                        textAlign: 'right',
                                                    }}>{'סכום'}</Text>
                                                </View>
                                                <View style={__inlineStyles.sstwqel}/>
                                            </View>

                                            {modalGetUnionDet && modalGetUnionDet.length ===
                                                undefined && (
                                                    <View style={[
                                                        styles.sliderItemGradientNotCard,
                                                        {width: '100%'}]}>
                                                        <Loader
                                                            isDefault
                                                            containerStyle={{backgroundColor: 'transparent'}}
                                                            size="small"
                                                            color={'#022258'}
                                                        />
                                                    </View>
                                                )}
                                            {modalGetUnionDet && modalGetUnionDet.length > 0 &&
                                                modalGetUnionDet.map((c, i) => {
                                                    const numberStyle = cs(c.expence,
                                                        [styles.dataValue, {color: colors.green4}],
                                                        {color: colors.red2})
                                                    const total1 = getFormattedValueArray(
                                                        c.expence ? -Math.abs(c.total) : c.total)

                                                    return (
                                                        <View key={i.toString()}>
                                                            <View
                                                                style={__inlineStyles.scqr0ct}>
                                                                <View style={__inlineStyles.sstwtk9}/>

                                                                <View style={__inlineStyles.s1uj5x0s}>
                                                                    <Text style={{
                                                                        fontSize: sp(16),
                                                                        color: '#022258',
                                                                        fontFamily: fonts.semiBold,
                                                                        textAlign: 'right',
                                                                    }}>{c.transName}</Text>
                                                                    {dataRow && dataRow.canChangeZefi && (
                                                                        <TouchableOpacity
                                                                            style={__inlineStyles.s1p2uxe5}
                                                                            onPress={this.removeItemFromModal(c, true)}>
                                                                            <Text style={{
                                                                                fontSize: sp(15),
                                                                                color: '#ef3636',
                                                                                fontFamily: fonts.regular,
                                                                                textAlign: 'right',
                                                                                textDecorationLine: 'underline',
                                                                                textDecorationStyle: 'solid',
                                                                                textDecorationColor: '#ef3636',
                                                                            }}>{'מחיקה'}</Text>
                                                                        </TouchableOpacity>
                                                                    )}
                                                                </View>
                                                                <View style={__inlineStyles.s17dfdl9}>
                                                                    <Text
                                                                        style={[
                                                                            styles.dataValueWrapper,
                                                                            styles.dataValueWrapperLevel2,
                                                                            {
                                                                                textAlign: 'right',
                                                                            }]}
                                                                        numberOfLines={1}
                                                                        ellipsizeMode="tail">
                                                                        <Text style={numberStyle}>{total1[0]}</Text>
                                                                        <Text
                                                                            style={styles.fractionalPart}>.{total1[1]}</Text>
                                                                    </Text>
                                                                    {dataRow && dataRow.canChangeZefi && (
                                                                        <TouchableOpacity
                                                                            onPress={this.handlePopRowEditsFromModal(
                                                                                c)}>
                                                                            <View style={__inlineStyles.s1jvsn67}>
                                                                                <Icon name="chevron-left" size={30}
                                                                                      color={'#022258'}/>
                                                                            </View>
                                                                        </TouchableOpacity>
                                                                    )}
                                                                </View>
                                                                <View style={__inlineStyles.sstwqel}/>
                                                            </View>
                                                            <View style={styles.dataRowSeparator}/>
                                                        </View>
                                                    )
                                                })}

                                            <View style={__inlineStyles.s118p06z}>
                                                <View style={__inlineStyles.sstwtk9}/>

                                                <View style={__inlineStyles.s15dus71}>
                                                    {modalGetUnionDet.length === 1 && (
                                                        <Text style={{
                                                            fontSize: sp(16.5),
                                                            color: '#022258',
                                                            fontFamily: fonts.bold,
                                                            textAlign: 'right',
                                                        }}>{'סה״כ מותג אחד'}</Text>
                                                    )}
                                                    {modalGetUnionDet.length > 1 && (
                                                        <Text style={{
                                                            fontSize: sp(16.5),
                                                            color: '#022258',
                                                            fontFamily: fonts.bold,
                                                            textAlign: 'right',
                                                        }}>{'סה״כ '}
                                                            {modalGetUnionDet.length}
                                                            {' מותגים'}
                                                        </Text>
                                                    )}
                                                </View>
                                                <View style={__inlineStyles.s15du90f}>
                                                    <Text
                                                        style={[
                                                            {
                                                                fontSize: sp(18),
                                                                color: '#022258',
                                                                textAlign: 'right',
                                                                flexDirection: 'row-reverse',
                                                            }]}
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail">
                                                        <Text
                                                            style={__inlineStyles.s1wrauco}>{totalModal[0]}</Text>
                                                        <Text
                                                            style={styles.fractionalPart}>.{totalModal[1]}</Text>
                                                    </Text>
                                                </View>
                                                <View style={__inlineStyles.sstwqel}/>
                                            </View>
                                        </ScrollView>
                                    </View>
                                </View>
                            </SafeAreaView>
                        </Modal>

                        <Modal
                            animationType="slide"
                            transparent={false}
                            visible={updateTypePopup !== false}
                            onRequestClose={() => {
                                // //console.log('Modal has been closed.')
                            }}>
                            <SafeAreaView style={__inlineStyles.s1kuhuvi}>
                                <View style={{
                                    flex: 1,
                                    // alignItems: 'center',
                                }}>

                                    <View style={__inlineStyles.sdgs6th}>
                                        <View style={cs(
                                            !isRtl,
                                            [
                                                {
                                                    flexDirection: 'row',
                                                    justifyContent: 'space-between',
                                                }],
                                            commonStyles.rowReverse,
                                        )}>
                                            <View style={{ // flex: 15,
                                                alignSelf: 'center',
                                            }}>
                                                <TouchableOpacity onPress={this.closeUpdateTypePopup}>
                                                    <Text style={{
                                                        fontSize: sp(16),
                                                        color: '#ffffff',
                                                        fontFamily: fonts.semiBold,
                                                    }}>{'ביטול'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                            <View style={__inlineStyles.st4fqo4}>
                                                <Text
                                                    style={{
                                                        fontSize: sp(20),
                                                        color: '#ffffff',
                                                        fontFamily: fonts.semiBold,
                                                        textAlign: 'center',
                                                    }}>
                                                    {'קטגוריה'}
                                                </Text>
                                            </View>
                                            <View style={{ // flex: 15,
                                                alignSelf: 'center',
                                            }}>
                                                <TouchableOpacity onPress={this.updateTypeOfTrans}>
                                                    <Text style={{
                                                        fontSize: sp(16),
                                                        color: '#ffffff',
                                                        fontFamily: fonts.semiBold,
                                                    }}>{'אישור'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={__inlineStyles.st17kfr}>
                                        <ScrollView
                                            style={[
                                                {
                                                    flex: 1,
                                                    position: 'relative',
                                                }]}
                                            contentContainerStyle={[
                                                {
                                                    backgroundColor: '#ffffff',
                                                    flexGrow: 1,
                                                    paddingTop: 0,
                                                    marginTop: 0,
                                                    paddingBottom: 0,
                                                }]}>

                                            <View style={__inlineStyles.s1nqzb47}>
                                                <Text style={{
                                                    fontSize: sp(22),
                                                    color: colors.blue32,
                                                    fontFamily: fonts.regular,
                                                    textAlign: 'center',
                                                }}>
                                                    {'כל תנועות העתיד השייכות למוטב '}
                                                    <Text
                                                        style={__inlineStyles.s1wrauco}>{updateTypePopup.accountMutavName}</Text>
                                                </Text>
                                                <Text style={{
                                                    fontSize: sp(22),
                                                    color: colors.blue32,
                                                    fontFamily: fonts.regular,
                                                    textAlign: 'center',
                                                }}>
                                                    {'יקוטלגו כ'}
                                                    <Text
                                                        style={__inlineStyles.s1wrauco}>{updateTypePopup.transTypeName}</Text>
                                                </Text>
                                            </View>

                                            <View
                                                style={[
                                                    cs(this.props.isRtl, commonStyles.row,
                                                        [commonStyles.rowReverse]), {
                                                        height: 42,
                                                        marginBottom: 8,
                                                    }]}>
                                                <View style={__inlineStyles.sk4ha7}/>
                                                <View style={__inlineStyles.s1n06rhc}>
                                                    <TouchableOpacity
                                                        style={[
                                                            cs(this.props.isRtl, commonStyles.row,
                                                                [commonStyles.rowReverse]), {
                                                                flex: 1,
                                                                flexDirection: 'row',
                                                                justifyContent: 'flex-end',
                                                                alignItems: 'center',
                                                            }]}
                                                        onPress={this.handleTransCategory(
                                                            updateTypePopup.updateType === 'future+past'
                                                                ? 'future'
                                                                : 'future+past')}>
                                                        <View style={__inlineStyles.sx6f744}>
                                                            {updateTypePopup.updateType === 'future+past' && (
                                                                <CustomIcon name="ok" size={16}
                                                                            color={colors.blue34}/>)}
                                                        </View>
                                                        <Text
                                                            style={[
                                                                styles.dataRowLevel3Text, {
                                                                    fontSize: sp(15),
                                                                    lineHeight: 42,
                                                                }, commonStyles.regularFont]}
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail">
                                                            {'עדכנו את הקטגוריה גם עבור תנועות עבר'}
                                                        </Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        </ScrollView>
                                    </View>
                                </View>
                            </SafeAreaView>
                        </Modal>

                        {
                            categoriesModalIsOpen && (
                                <CategoriesModal
                                    isOpen
                                    isRtl={isRtl}
                                    companyId={currentCompanyId}
                                    bankTrans={categoryItem || dataRow?.transType}
                                    onClose={this.handleCloseCategoriesModal}
                                    onUpdateBankTrans={this.handleUpdateBankTrans}
                                    onSelectCategory={this.handleSelectCategory}
                                    onCreateCategory={this.handleCreateBankTransCategory}
                                    onRemoveCategory={this.handleRemoveBankTransCategory}
                                />
                            )
                        }

                    </Fragment>

                    <FloatingAction
                        color="#0addc1"
                        size={54}
                        overlayColor="#ffffffbf"
                        actions={this.actions}
                        onPressItem={(name) => {
                            switch (name) {
                                case 'expected_income':
                                    this.addMovement(400)();
                                    break;
                                case 'expected_expense':
                                    this.addMovement(44)();
                                    break;
                                case 'recommendation':
                                    this.goToRECOMMENDATION();
                                    break;
                            }
                        }}
                    />

                    {/*<View style={[styles.panelContainer]} pointerEvents={'box-none'}>*/}


                    {/*</View>*/}
                </View>
                <BottomSheet
                    ref={this.handleSetRef}
                    index={-1}
                    use="spring"
                    animationConfigs={{
                        damping: 80,
                        overshootClamping: true,
                        restDisplacementThreshold: 0.1,
                        restSpeedThreshold: 0.1,
                        stiffness: 500,
                    }}
                    snapPoints={[360, Screen.height - 70]}
                    onChange={this.onDrawerSnap}
                    enablePanDownToClose
                    backdropComponent={(props) => (
                        <BottomSheetBackdrop {...props}
                                             style={[
                                                 {
                                                     zIndex: 9999,
                                                     elevation: 9999,
                                                 },
                                             ]}
                                             appearsOnIndex={0}
                                             disappearsOnIndex={-1} opacity={0.8}
                                             pressBehavior={'close'}/>
                    )}
                    handleIndicatorStyle={{backgroundColor: 'grey'}}
                    containerStyle={styles.panelContainer}
                    style={__inlineStyles.s1dgmtjr}
                    enableDynamicSizing={false}
                >
                    <BottomSheetView style={styles.panel}>
                        <View style={__inlineStyles.s1dldhhn}>
                            {dataRow && dataRow.canChangeZefi &&
                                !(dataRow.sourceProgramName === 'BANK' &&
                                    AppTimezone.moment(dataRow.transDate)
                                        .isBefore(AppTimezone.moment()
                                            .subtract(1, 'days')
                                            .startOf('day'))) && (
                                    <TouchableOpacity
                                        onPress={this.openActionSheet}
                                        style={__inlineStyles.sk7ry9m}>
                                        <Icon
                                            iconStyle={{}}
                                            name="dots-three-horizontal"
                                            type="entypo"
                                            size={22}
                                            color={'#022258'}
                                        />
                                    </TouchableOpacity>
                                )}

                            <View style={__inlineStyles.s19r8wqp}>
                                {dataRow && (
                                    <View>
                                        <View style={__inlineStyles.s1xviqyw}>
                                            <TouchableOpacity
                                                style={__inlineStyles.ss9vyb5}
                                                activeOpacity={(editDesc) ? 0.3 : 1}
                                                onPress={editDesc ? this.handleToggleEditDesc : null}>
                                                <Text
                                                    style={styles.panelTitle}>{dataRow.transName.replace(/\n/g, '')}</Text>

                                                {!dataRow.canChangeZefi && (
                                                    <Text
                                                        style={styles.panelTitle}>{' - סכום סופי'}</Text>
                                                )}
                                            </TouchableOpacity>
                                            <Text style={styles.panelSubtitle}>
                                                <Text style={numberStyle}>{total[0]}</Text>
                                                <Text style={[
                                                    {
                                                        color: colors.gray7,
                                                        fontFamily: fonts.light,
                                                    }]}>.{total[1]}</Text>
                                            </Text>

                                            <View style={__inlineStyles.se1fixz}/>
                                        </View>
                                    </View>
                                )}

                                <Animated.ScrollView
                                    ref={scrollViewTop => (this.scrollViewTop = scrollViewTop)}
                                    maximumZoomScale={0}
                                    decelerationRate={'fast'}
                                    disableIntervalMomentum
                                    disableScrollViewPanResponder
                                    directionalLockEnabled
                                    automaticallyAdjustContentInsets={false}
                                    scrollEnabled={currentOpenItemIndex === 'Top' ||
                                        (currentOpenItemIndex === 'Middle' && inProgressSnap)}
                                    showsVerticalScrollIndicator={false}
                                    scrollEventThrottle={1}
                                    onScroll={
                                        Animated.event([{nativeEvent: {contentOffset: {}}}],
                                            {
                                                useNativeDriver: false,
                                                isInteraction: false,
                                                listener: e => {
                                                    const offset = e.nativeEvent.contentOffset.y
                                                    if (offset < 0) {
                                                        this.setState({
                                                            inProgressSnap: true,
                                                        })
                                                        if (this.scrollViewTop) {
                                                            this.scrollViewTop.scrollTo({
                                                                animated: false,
                                                                y: 0,
                                                                x: 0,
                                                            })
                                                        }
                                                        if (this.listRef && this.listRef.snapToIndex) {
                                                            this.listRef.snapToIndex(1)
                                                        }
                                                        setTimeout(() => {
                                                            // this.props.dispatch(setOpenedBottomSheet(false))
                                                            this.setState({
                                                                inProgressSnap: false,
                                                            })
                                                        }, 30)
                                                    }
                                                },
                                            })
                                    }>

                                    {dataRow && (
                                        <View>
                                            <View style={__inlineStyles.s1xviqyw}>
                                                <View style={__inlineStyles.sj3375k}>
                                                    <View style={__inlineStyles.s1qjtnjf}>
                                                        <View style={__inlineStyles.s1wvawpk}>
                                                            <AccountIcon account={account}/>
                                                        </View>
                                                        <View>
                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{account.accountNickname}</Text>
                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{'ח-ן'}</Text>
                                                        </View>
                                                    </View>

                                                    {dataRow.asmachta !== null && (
                                                        <View style={__inlineStyles.s1eahm8c}>
                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{dataRow.asmachta}</Text>
                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{'אסמכתא'}</Text>
                                                        </View>
                                                    )}

                                                    {this.showIconRef(dataRow.targetType) && (
                                                        <View style={__inlineStyles.s1nhq8a2}>
                                                            <View style={__inlineStyles.s1w9jax6}>
                                                                <Image
                                                                    style={styles.cyclicIcon}
                                                                    source={require(
                                                                        '../../../assets/cyclic.png')}
                                                                />
                                                            </View>

                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{'תנועה קבועה'}</Text>
                                                        </View>
                                                    )}
                                                </View>

                                                <View style={__inlineStyles.se1fixz}/>

                                                {(dataRow.nigreret) && (
                                                    <View
                                                        style={__inlineStyles.sa249nk}>

                                                        <View style={__inlineStyles.sp1oovy}>
                                                            <Image
                                                                style={[
                                                                    {
                                                                        resizeMode: 'contain',
                                                                        height: 18,
                                                                        width: 18,
                                                                    }]}
                                                                source={require(
                                                                    '../../../assets/bankmatch.png')}
                                                            />
                                                            <View style={commonStyles.spaceDividerDouble}/>
                                                            <Text
                                                                style={[
                                                                    styles.dataRowLevel3Text,
                                                                    {color: colors.red2}]}>
                                                                {'נגרר'} {getDaysBetweenTwoDates(new Date(),
                                                                new Date(dataRow.originalDate))} {'ימים'}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                )}

                                                {(!dataRow.nigreret) && (
                                                    <View style={__inlineStyles.se1fixz}/>
                                                )}

                                                <TouchableOpacity
                                                    activeOpacity={(dataRow.unionId && dataRow.targetType === 'SOLEK_TAZRIM') ? 0.2 : 1}
                                                    onPress={dataRow.unionId && dataRow.targetType === 'SOLEK_TAZRIM' ? this.getUnionDet : null}
                                                    style={__inlineStyles.sa249nk}>
                                                    <View style={__inlineStyles.sp1oovy}>
                                                        <CustomIcon
                                                            name={getBankTransIcon(dataRow.paymentDesc)}
                                                            size={16}
                                                            color={'#022258'}
                                                        />
                                                        <View style={commonStyles.spaceDividerDouble}/>
                                                        <Text
                                                            style={styles.dataRowLevel3Text}>{this.props.searchkey && this.props.searchkey.length > 0 && this.props.searchkey.find((it) => it.paymentDescription === dataRow.paymentDesc) ? this.props.searchkey.find((it) => it.paymentDescription === dataRow.paymentDesc).name : ''}</Text>
                                                    </View>

                                                    {dataRow.unionId && dataRow.targetType ===
                                                        'SOLEK_TAZRIM' && (
                                                            <Icon name="chevron-left" size={24}
                                                                  color={colors.blue32}
                                                                  style={__inlineStyles.sel5u4x}/>
                                                        )}
                                                </TouchableOpacity>

                                                <View style={__inlineStyles.se1fixz}/>

                                                {!editCategory ? (
                                                    <View
                                                        style={__inlineStyles.su1eud6}>
                                                        <View style={__inlineStyles.sp1oovy}>
                                                            <CustomIcon
                                                                name={getTransCategoryIcon(dataRow?.transType?.iconType)}
                                                                size={16}
                                                                color={'#022258'}
                                                            />
                                                            <View style={commonStyles.spaceDividerDouble}/>
                                                            <Text
                                                                style={styles.dataRowLevel3Text}>{(!textCategory) ? dataRow?.transType?.transTypeName : textCategory}</Text>
                                                        </View>
                                                    </View>
                                                ) : (
                                                    <TouchableOpacity
                                                        activeOpacity={(!textCategory) ? 1 : 0.3}
                                                        style={{
                                                            opacity: (textCategory) ? 0.3 : 1,
                                                            flexDirection: 'row-reverse',
                                                            marginVertical: 15,
                                                            alignItems: 'center',
                                                            alignContent: 'center',
                                                            justifyContent: 'space-between',
                                                        }}
                                                        onPress={(!textCategory)
                                                            ? this.handleOpenCategoriesModal
                                                            : null}>

                                                        <View style={__inlineStyles.sp1oovy}>
                                                            <CustomIcon
                                                                name={getTransCategoryIcon(dataRow?.transType?.iconType)}
                                                                size={16}
                                                                color={'#022258'}
                                                            />
                                                            <View style={commonStyles.spaceDividerDouble}/>
                                                            <Text
                                                                style={styles.dataRowLevel3Text}>{(!textCategory) ? dataRow?.transType?.transTypeName : textCategory}</Text>
                                                        </View>

                                                        {(!textCategory) && (
                                                            <Icon name="chevron-left" size={24}
                                                                  color={colors.blue32}
                                                                  style={__inlineStyles.sel5u4x}/>
                                                        )}
                                                    </TouchableOpacity>
                                                )}

                                                <View style={__inlineStyles.se1fixz}/>
                                            </View>

                                            {((dataRow.targetType === 'CYCLIC_TRANS' &&
                                                    dataRow.unionId !== null) || dataRow.pictureLink) &&
                                                (<View style={__inlineStyles.s1a7ttv}>
                                                        <CheckTransSlider
                                                            idxCategory={idxCategory}
                                                            handleOpenCategoriesModal={this.handleOpenCategoriesInsideModal}
                                                            enabledEditCategory
                                                            categories={categories}
                                                            isRtl={isRtl}
                                                            account={account}
                                                            parentIsOpen
                                                            inProgress={inProgressDetails}
                                                            details={details}
                                                            bankTrans={dataRow}
                                                        />
                                                    </View>
                                                )}

                                        </View>
                                    )}
                                </Animated.ScrollView>
                            </View>
                        </View>
                    </BottomSheetView>
                </BottomSheet>
                <ActionSheet
                    showSeparator={false}
                    style={{
                        paddingHorizontal: 20,
                        flex: 1,
                        zIndex: 99999,
                        elevation: 999,
                    }}
                    ref={(actionSheet) => {
                        this.bottomActionSheet = actionSheet
                    }}
                    position="bottom"
                    onChange={this.onChange}
                    multiple
                    showSelectedIcon={false}
                >
                    <ActionSheetItemsMemo
                        dataRow={dataRow}
                        deletedItems={deletedItems}
                        editBtn={editBtn}
                        onItemPress={this.onItemPress}
                    />
                </ActionSheet>
            </Fragment>
        )
    }
}


export default connect(state => ({
    globalParams: state.globalParams,
    isRtl: state.isRtl,
    currentCompanyId: state.currentCompanyId,
    accounts: getAccount(state),
    accountGroups: getAccountGroups(state),
    cashFlowAggregatedData: cashFlowAggregatedCalculateNigrarot(state),
    cashFlowDetailsData: getCashFlowDetailsDataBySections(state),
    accountBalanceChartData: state.cashFlowBalanceChartData,
    searchkey: state.searchkey,
}))(
    withTranslation()(
        withSafeAreaInsets(
            CashFlowScreen
        )
    )
);


const __inlineStyles = StyleSheet.create({
    se88r4v: {width: 21, height: 31.5},
    sedjamn: {width: 25.5, height: 25.5},
    su5xe1b: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 999999,
        height: '100%',
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        alignContent: 'center',
    },
    smrqzy8: {
        backgroundColor: 'black',
        opacity: 0.7,
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 999999,
        height: '100%',
        width: '100%',
    },
    s1r2dmmh: {
        height: 400,
        width: '100%',
        zIndex: 9999999,
        backgroundColor: 'white',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
    s18tm2po: {marginTop: 30,},
    sqzwupv: {
        flex: 1,
        position: 'relative',
    },
    svz9krp: {
        height: 77,
        width: 82,
    },
    s1kuhuvi: {
        flex: 1,
        marginTop: 0,
        paddingTop: 0,
        position: 'relative',
    },
    s8p1t9a: {
        flex: 1,
        alignItems: 'center',
    },
    s1k3dugt: {
        height: 68,
        backgroundColor: '#002059',
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
        alignItems: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        justifyContent: 'center',
    },
    s1m76g35: {
        flex: 15,
        alignSelf: 'center',
    },
    st4fqo4: {
        alignItems: 'center',
        flex: 70,
        alignSelf: 'center',
    },
    sstwps7: {flex: 15,},
    s1lt37a6: {flex: 1, backgroundColor: '#fff'},
    s1mf6n95: {
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center'
    },
    sgn9zdf: {width: '100%', height: '100%'},
    s1m7o2f0: {flex: 1,},
    sm3e211: {
        height: 50,
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
    },
    s1v1y9co: {alignSelf: 'center',},
    s1sc8uxq: {
        height: '100%',
        width: '100%',
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
        flex: 1,
    },
    s1o3utfg: {
        height: 60,
        backgroundColor: '#002059',
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
    },
    s11t6rey: {alignItems: 'center'},
    s1jvsn67: {marginRight: 'auto',},
    ssm05oz: {
        width: '100%',
        height: '100%',
        marginTop: 10,
        marginBottom: 10,
        paddingLeft: 0,
        paddingRight: 10,
        flex: 1,
    },
    s7j1214: {
        height: 38,
        flex: 1,
        backgroundColor: '#dde7f1',
        flexDirection: 'row-reverse',
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    sstwtk9: {flex: 68,},
    s15dus71: {flex: 330,},
    s15du90f: {flex: 284,},
    sstwqel: {flex: 20,},
    scqr0ct: {
        height: 63,
        flex: 1,
        backgroundColor: '#ffffff',
        flexDirection: 'row-reverse',
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    s1uj5x0s: {
        flex: 330,
        flexDirection: 'column',
        height: 55,
        justifyContent: 'flex-end',
    },
    s1p2uxe5: {
        alignSelf: 'flex-end',
        alignContent: 'flex-end',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    s17dfdl9: {
        flex: 284,
        flexDirection: 'row-reverse',
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
    },
    s118p06z: {
        height: 38,
        flex: 1,
        marginTop: 10,
        backgroundColor: '#ffffff',
        flexDirection: 'row-reverse',
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    s1wrauco: {fontFamily: fonts.semiBold,},
    sdgs6th: {
        height: 60,
        backgroundColor: '#002059',
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
        alignItems: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        justifyContent: 'center',
    },
    st17kfr: {
        width: '100%',
        height: '100%',
        marginTop: 15,
        marginBottom: 10,
        paddingLeft: 0,
        paddingRight: 0,
        flex: 1,
    },
    s1nqzb47: {marginBottom: 15,},
    sk4ha7: {
        flex: 0.46,
        alignItems: 'flex-end',
    },
    s1n06rhc: {
        flex: 7.3,
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 21,
        borderBottomRightRadius: 20,
        borderTopRightRadius: 20,
    },
    sx6f744: {
        marginRight: 'auto',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    s1dgmtjr: {zIndex: 999},
    s1dldhhn: {left: 0, right: 0, height: Screen.height - 90},
    sk7ry9m: {
        position: 'absolute',
        top: 10,
        right: 20,
        zIndex: 9999,
        elevation: 9999,
    },
    s19r8wqp: {
        left: 0,
        right: 0,
        height: Screen.height - 90,
    },
    s1xviqyw: {paddingHorizontal: 10,},
    ss9vyb5: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
    },
    se1fixz: {
        height: 1,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        width: '100%',
        backgroundColor: colors.gray30,
    },
    sj3375k: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'space-between',
        marginVertical: 8,
        marginHorizontal: 15,
    },
    s1qjtnjf: {
        flex: 1,
        flexDirection: 'row-reverse',
        alignSelf: 'center',
        justifyContent: 'center',
    },
    s1wvawpk: {
        paddingLeft: 5,
        alignSelf: 'flex-start',
    },
    s1eahm8c: {
        flex: 1,
        alignSelf: 'center',
        justifyContent: 'center',
    },
    s1nhq8a2: {
        flex: 1,
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
    },
    s1w9jax6: {
        height: 20,
        alignSelf: 'center',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
    },
    sa249nk: {
        flexDirection: 'row-reverse',
        marginVertical: 15,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'space-between',
    },
    sp1oovy: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
    },
    sel5u4x: {alignSelf: 'flex-start',},
    su1eud6: {
        opacity: 0.3,
        flexDirection: 'row-reverse',
        marginVertical: 15,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'space-between',
    },
    s1a7ttv: {
        marginTop: 18,
        alignSelf: 'center',
        flex: 1,
        marginBottom: 20,
    },
    s1uj20u9: {position: 'absolute', top: 2, right: -25},
    s10t74am: {position: 'absolute', top: 3, right: -21},
    sioqgn5: {position: 'absolute', top: 6, right: -21},
    s12i43nb: {
        alignItems: 'flex-end',
        alignSelf: 'flex-end',
        alignContent: 'flex-end',
        justifyContent: 'flex-end',
        flex: 1,
    },
    s2ih4sr: {
        position: 'absolute',
        top: 2,
        right: -25,
    },
    s4nbtke: {
        position: 'absolute',
        top: 3,
        right: -21,
    },
    sb1vw5n: {
        position: 'absolute',
        top: 6,
        right: -21,
    }
});
