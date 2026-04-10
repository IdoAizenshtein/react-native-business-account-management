/* eslint-disable no-unused-vars */
/* eslint-disable no-shadow */
import React, {Fragment, PureComponent} from 'react'
import SmartList from '../../components/SmartList/SmartList';
import {
    ActivityIndicator,
    Animated,
    BackHandler,
    Dimensions,
    FlatList,
    Image,
    Linking,
    RefreshControl,
    ScrollView,
    SectionList,
    StyleSheet,
    Text,
    TouchableHighlight,
    TouchableOpacity,
    View
} from 'react-native';
import {Pie as VPie, PolarChart} from 'victory-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {connect} from 'react-redux'
import {withTranslation} from 'react-i18next'
import {getAccount, getAccountBankTransBySections, getAccountGroups} from '../../redux/selectors/account'
import {IS_IOS} from '../../constants/common'
import {colors, fonts} from '../../styles/vars'
import commonStyles from '../../styles/styles'
import CustomIcon from '../../components/Icons/Fontello'
import AccountIcon from '../../components/AccountIcon/AccountIcon'
import TextIcon from '../../components/Icons/TextIcon'
import {
    combineStyles as cs,
    getBankTransIcon,
    getCurrencyChar,
    getErrText,
    getFormattedValueArray,
    getTransCategoryIcon,
    goTo,
    goToBack,
    sp,
} from '../../utils/func'
import {BANK_TOKEN_STATUS, DEFAULT_PRIMARY_CURRENCY, PASSWORD_RECOVERY_LINKS} from '../../constants/bank'
import {getAccountIdForSelection} from '../../utils/account'
import AccountsModal from '../../components/AccountsModal/AccountsModal'
import {getAccounts, selectAccounts} from '../../redux/actions/account'
import {setAlerts} from "../../redux/actions/alerts";
import UncontrolledChartSlider from '../../components/Chart/UncontrolledChartSlider'
import {values} from 'lodash'
import {getCashFlowBalanceChartData} from '../../redux/actions/cashFlow'
import {AccountAlertOverview} from '../../components/AccountAlert/AccountAlertOverview'
import AccountAlertDetails from '../../components/AccountAlert/AccountAlertDetails'
import {BANK_ACCOUNTS, CASH_FLOW, CHECKS, CREDIT_CARD, PACKAGES, SLIKA} from '../../constants/navigation'
import {Icon} from '@rneui/base'
import AggregateDataTypeRow from './AggregateDataTypeRow'
import Api from '../../api/Api'
import DataListSectionHeader from '../../components/DataList/DataListSectionHeader'
import {dateToFromNowDaily, isToday} from '../../utils/date'
import {
    approveDowngradeApi,
    approveUpgradeApi,
    cashFlowAggregateDataApi,
    deleteRowDepositApi,
    deleteRowLoanApi,
    denyUpgradeApi,
    getAccountCflTransTypeApi,
    getDepositDetailsApi,
    getLoanDetailsApi,
    getStatusTokenTypeApi,
} from '../../api'
import AppTimezone from '../../utils/appTimezone'
import CalendarModal from './CalendarModal'
import {LocaleConfig} from 'react-native-calendars'
import AlertsTrial from '../../components/AlertsTrial/AlertsTrial'
import BankTokenService from '../../services/BankTokenService'
import UpdateTokenModal
    from '../../screens/SettingsScreen/components/BaseTokenTab/components/AddTokenModal/UpdateTokenModal'
import BlockedModal
    from '../../screens/SettingsScreen/components/BaseTokenTab/components/AddTokenModal/components/BlockedModal'
import {getCompanies, selectCompany} from '../../redux/actions/company'
import {PAYMENTS_TO_BIZIBOX_TAB} from '../../constants/settings'
import BottomSheetMutavim from '../../components/BottomSheetMutavim/BottomSheetMutavim'
import {setOpenedBottomSheet} from '../../redux/actions/user'
import styles, {DATA_ROW_HEIGHT} from './OverviewScreenStyles'
import PieChart from "../../components/Chart/PieChart";
import ModalWrap from '../../components/Modal/Modal';
import {setCompanyUi} from "../../redux/actions/companyUi";

const AnimatedSectionList = Animated.createAnimatedComponent(SectionList)
const winWidth = Dimensions.get('window').width
const numberFormat = new Intl.NumberFormat('he')

const __inlineStyles = StyleSheet.create({
    s8iwcmb: {
        alignItems: 'center',
        flexDirection: 'row-reverse',
    },
    s54w08d: {
        alignItems: 'center',
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
    },
    s1y5xp16: {width: 20,},
    si8izjc: {
        flex: 1,
        height: 0,
        backgroundColor: 'transparent',
    },
    sz13ilg: {
        flex: 1,
        height: 87,
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
        paddingHorizontal: 10,
    },
    s1m7o2f0: {flex: 1,},
    s1rzkol5: {
        textAlign: 'center',
        alignSelf: 'center',
    },
    s327243: {
        height: 9.5,
        width: '100%',
        backgroundColor: '#ffffff',
    },
    s166kvp5: {
        height: 64.5,
        flex: 1,
        flexDirection: 'row-reverse',
        justifyContent: 'center',
    },
    s12lz527: {
        flex: 153,
        backgroundColor: '#f3f6fa',
        flexDirection: 'column',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
    },
    sx4tdiy: {
        flex: 597,
        borderTopColor: '#e7e8e8',
        borderTopWidth: 1,
        borderBottomColor: '#e7e8e8',
        borderBottomWidth: 1,
        flexDirection: 'row-reverse',
        paddingHorizontal: 7.5,
    },
    sfjgo99: {
        flex: 400,
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingLeft: 7.5,
    },
    s1jxa0oq: {
        flex: 200,
        alignItems: 'flex-end',
        justifyContent: 'center',
        alignContent: 'center',
    },
    s1dzu8ds: {flex: 1},
    suu2ww0: {
        height: 1,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    s157jx60: {
        height: 1,
        width: '80%',
        backgroundColor: '#0f3860',
    },
    s1hnenlz: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        flex: 35,
    },
    s9vo9jh: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: 49.5,
    },
    s8cq387: {
        flexDirection: 'column',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1q33h7o: {
        flexDirection: 'row-reverse',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1bf7oi1: {
        flexDirection: 'row-reverse',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sb5q3nn: {
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
    },
    s1mmxmsw: {
        width: 50,
        height: 50,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        borderRadius: 25,
        backgroundColor: '#cd1010',
    },
    ske9nxx: {marginRight: -8,},
    s1bz2cym: {
        width: 50,
        height: 50,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        borderRadius: 25,
        backgroundColor: '#229f88',
    },
    s1qvg4sa: {
        width: 50,
        height: 50,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        borderRadius: 25,
        backgroundColor: '#818080',
    },
    srhc551: {
        width: '100%',
        height: 282,
        paddingHorizontal: 5,
        overflow: 'visible',
    },
    scp3n5j: {paddingTop: 10,},
    s1xdcful: {
        height: 178,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    s1fbjs2v: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignItems: 'center',
        height: 38,
    },
    sq8nv0f: {paddingHorizontal: 23.5,},
    sbyc9t: {
        height: 4,
        width: '100%',
    },
    ssyez4e: {
        backgroundColor: 'white',
        paddingVertical: 10,
    },
    s12lg86v: {
        marginLeft: winWidth / 2 - 110,
        height: 220,
        width: 220,
        flexDirection: 'column',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s14x1eqm: {
        marginRight: winWidth / 2 - 110,
        height: 220,
        width: 220,
        flexDirection: 'column',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1pl42it: {
        flex: 1,
        flexGrow: 1,
        flexDirection: 'row',
        marginBottom: 10,
    },
    s17wszpo: {backgroundColor: 'white',},
    shfcpil: {
        flexDirection: 'row-reverse',
        marginBottom: 10,
    },
    s6rwxv6: {
        width: 79 / 2,
        height: 72 / 2,
    },
    s186q2g2: {width: 7.5,},
    sjlvxgc: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-end',
        alignContent: 'center',
        width: 100,
    },
    s1c38cp3: {width: 9,},
    ski7zat: {
        width: 79 / 2,
        height: 80 / 2,
    },
    s1p2n41n: {
        width: 73 / 2,
        height: 80 / 2,
    },
    s9e6mzi: {
        width: 100,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-end',
        alignContent: 'center',
    },
    s17tskjt: {
        width: 59 / 2,
        height: 57 / 2,
    },
    s1f28pqh: {
        width: 58 / 2,
        height: 58 / 2,
    },
    shbz94f: {
        width: 63 / 2,
        height: 58 / 2,
    },
    s1y4tes0: {
        width: 57 / 2,
        height: 63 / 2,
    },
    skeymeo: {
        backgroundColor: 'white',
        flex: 1,
    },
    s19mwtz: {marginVertical: 10,},
    s1v1y9co: {alignSelf: 'center',},
    sosz75z: {
        elevation: 5,
        zIndex: 5,
        width: '100%',
    },
    spfyq2m: {
        backgroundColor: '#022258',
        height: 48,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sq2m0an: {
        backgroundColor: '#818181',
        flex: 1,
        marginTop: 0,
        paddingTop: 0,
        position: 'relative',
    },
    skswyc8: {
        backgroundColor: '#ffffff',
        flex: 1,
        alignItems: 'center',
    },
    s1o3utfg: {
        height: 60,
        backgroundColor: '#002059',
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
    },
    sstwps7: {flex: 15,},
    st4fqo4: {
        alignItems: 'center',
        flex: 70,
        alignSelf: 'center',
    },
    s1m76g35: {
        flex: 15,
        alignSelf: 'center',
    },
    sje69e5: {
        alignSelf: 'flex-end',
        alignContent: 'flex-end',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    szg1exw: {
        width: '100%',
        height: '100%',
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
        flex: 1,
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
    swi53k7: {
        width: '80%',
        height: '100%',
        marginTop: 44,
        marginBottom: 10,
        paddingLeft: 0,
        paddingRight: 10,
        flex: 1,
    },
    s12xdixh: {
        alignItems: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        marginVertical: 35,
    },
    s2ra7fo: {
        flex: 1,
        backgroundColor: '#ffffff',
        alignItems: 'center',
    },
    sap0u7y: {
        flex: 15,
        alignItems: 'flex-end',
        alignSelf: 'flex-end',
        alignContent: 'flex-end',
        justifyContent: 'flex-end',
    },
    s16j5ps1: {
        width: '100%',
        height: '100%',
        marginTop: 44,
        marginBottom: 10,
        paddingLeft: 0,
        paddingRight: 0,
    },
    sstwrui: {flex: 4.5},
    sdtr9rz: {
        flex: 3,
        alignItems: 'flex-end',
        alignContent: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
    },
    s37iq5r: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        flex: 1,
        height: 120,
        width: 120,
        alignItems: 'center',
        marginTop: 5,
        position: 'relative'
    },
    srwmb8k: {
        width: '70%',
        marginTop: 5,
        marginBottom: 5,
        paddingLeft: 0,
        paddingRight: 0,
        alignItems: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        justifyContent: 'center',
    },
    s1etoj60: {
        flex: 2.5,
        alignItems: 'flex-end',
    },
    s1m7o2fv: {flex: 2,},
    sew7iid: {
        width: '95%',
        height: '100%',
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: 5,
        paddingRight: 5,
        flex: 1,
    },
    s6y6c8q: {
        flex: 16,
        alignItems: 'flex-end',
    },
    sml0je5: {
        flex: 4,
        alignItems: 'flex-end',
    },
    s1jvsn67: {marginRight: 'auto',},
    s1x757t5: {
        width: '70%',
        height: '100%',
        marginTop: 44,
        marginBottom: 10,
        paddingLeft: 0,
        paddingRight: 0,
        flex: 1,
    },
    si5fsfd: {
        flex: 8,
        alignItems: 'flex-end',
    },
    s1mws4vf: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: Dimensions.get('window').height,
        width: Dimensions.get('window').width,
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 999999,
    },
    s1aickq7: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        left: 0,
        top: 0,
        zIndex: 9,
        height: '100%',
        width: '100%',
        backgroundColor: '#cccccc',
        opacity: 0.7,
    },
    si6e0t2: {
        height: 20,
        alignSelf: 'flex-start',
    },
    sukrjxr: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: Dimensions.get('window').height,
        width: Dimensions.get('window').width,
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 999999,
    },
    s1aaly7j: {
        height: 20,
        alignSelf: 'flex-end',
        marginRight: 13,
    },
    s5aczaw: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignItems: 'flex-end',
        alignContent: 'center',
        alignSelf: 'center',
    },
    srhq1s0: {
        width: 289.5,
        height: 1,
        backgroundColor: '#022258',
        marginBottom: 20,
    },
    s1490nuf: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: Dimensions.get('window').height,
        width: Dimensions.get('window').width,
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 999999,
    },
    s15fc1zj: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        left: 0,
        top: 0,
        zIndex: 999,
        height: '100%',
        width: '100%',
        backgroundColor: '#cccccc',
        opacity: 0.7,
    },
    s7xhp1d: {
        borderWidth: 1,
        borderColor: '#f3ca35',
        marginHorizontal: 5,
        marginVertical: 5,
        flex: 1,
        width: '97%',
        borderRadius: 5,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    s1z4i0: {
        height: 20,
        marginBottom: 10,
        marginTop: 5,
        alignSelf: 'flex-start',
        marginLeft: 10,
    },
    scbnag2: {
        width: 73 / 2,
        height: 74 / 2,
        alignSelf: 'center',
    },
    s13z5fl3: {
        width: '100%',
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignItems: 'flex-end',
        alignContent: 'center',
        alignSelf: 'center',
        height: 34,
        backgroundColor: '#dde7f1',
    },
    syjkdej: {
        width: 397 / 2,
        height: 69 / 2,
        backgroundColor: '#022258',
        alignSelf: 'center',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        borderRadius: 6,
    },
    s48figh: {
        opacity: 1,
        position: 'absolute',
        bottom: 0,
        right: 0,
        left: 0,
        top: 0,
        zIndex: 9,
        elevation: 9,
        height: '100%',
        width: '100%',
        flexDirection: 'row',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'flex-start',
        alignContent: 'center',
    },
    s1ouk9ea: {
        height: 20,
        marginBottom: 5,
        marginTop: 5,
        alignSelf: 'flex-start',
        marginLeft: 10,
    },
    s1utzu52: {
        width: 73 / 2,
        height: 74 / 2,
        alignSelf: 'center',
        marginBottom: 5,
    },
    s1yr6oww: {
        marginTop: 20,
        marginBottom: 7,
        width: 397 / 2,
        height: 69 / 2,
        backgroundColor: '#022258',
        alignSelf: 'center',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        borderRadius: 6,
    },
    s1lvcfar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: Dimensions.get('window').height,
        width: Dimensions.get('window').width,
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 999999,
    },
    s126ba31: {
        height: 20,
        marginBottom: 0,
        marginTop: 5,
        alignSelf: 'flex-start',
        marginLeft: 10,
    },
    s17rv682: {
        marginTop: 22,
        width: 397 / 2,
        height: 69 / 2,
        backgroundColor: '#022258',
        alignSelf: 'center',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        borderRadius: 6,
    }
});

export const LoanPie = ({loanRow}) => {
    const size = 120;       // קוטר (מקביל ל-radius 60)
    const innerRadius = 45; // חור פנימי

    const monthsPaid = Math.floor(
        (loanRow.loanPayments - loanRow.paymentsNumberLeft) / (loanRow.loanPayments / 12)
    );

    const data = Array.from({length: 12}).flatMap((_, i) => {
        const active = monthsPaid >= (i + 1);
        return [
            {label: `M${i + 1}`, y: 10, color: active ? '#29c2c7' : '#cee8e9'},
            {label: `S${i + 1}`, y: 0.6, color: '#ffffff'}, // מפריד לבן
        ];
    });

    return (
        <PolarChart
            data={data}
            labelKey="label"
            valueKey="y"
            colorKey="color"
            containerStyle={{width: size, height: size, flex: 0}}
        >
            <VPie.Chart innerRadius={innerRadius} size={size}/>
        </PolarChart>
    );
};

class OverviewScreen extends PureComponent {
    height = null
    _lastScrollToggleTs = 0

    constructor(props) {
        super(props)
        const openPopupAfterUpgrade = props && props.route && props?.route?.params && props?.route?.params.openPopupAfterUpgrade

        this.state = {
            isReady: true,
            inProgress: false,
            isLayoutComplete: false,
            isLayoutCompleted: false,
            progressModalDetails: false,
            progressPies: true,
            showtrialBlocked: false,
            lockedModalIsOpen: false,
            currentToken: null,
            updateTokenModalIsOpen: false,
            newTokenStatus: null,
            statusToken: null,
            openPopupAfterUpgrade: !!openPopupAfterUpgrade,
            fadeAnimUpgrade: new Animated.Value(1),
            refreshing: false,
            accountBalanceChartData: null,
            calendarModalIsOpen: false,
            cashFlowAggregatedData: null,
            headerMaxHeight: 0,
            alertDetailsIsOpen: false,
            selectedAccountIds: [],
            currentSelectedAccountId: null,
            selectedGroup: null,
            accountsModalIsOpen: false,
            pointerEvents: 'none',
            dataPopUpDetails: false,
            scrollAnim: new Animated.Value(0),
            dateFromTimestamp: AppTimezone.moment().valueOf(),
            dateTillTimestamp: AppTimezone.moment().add(1, 'month').valueOf(),
            transTypeWidth: 0,
            paymentDescWidth: ((winWidth / 2)),
            typePie: 'PAYMENT_DESC',
            aggregateDataType: {
                expenses: [],
                incomes: [],
                totalExpenses: null,
                totalIncomes: null,
            },
            categoriesArr: [],
            typePieChooseExpense: false,
            currentOpenItemIndex: null,
            financialData: {
                creditCard: 0,
                deopsit: 0,
                inChecks: 0,
                lenicaion: 0,
                loans: 0,
                mishmeretBabank: 0,
                outChecks: 0,
                slika: 0,
            },
            bankTrans: null,
            enabledScroll: true,
            stateTextMonth: '',
            loanModalIsOpen: false,
            dateFrom: AppTimezone.moment()
                .startOf('month')
                .format('YYYY-MM-DD'),
            dateTill: AppTimezone.moment().format('YYYY-MM-DD'),
            loans: [],
            deleteLoanModal: false,
            showLoanRowModal: false,
            loanRow: {},
            deposit: [],
            deleteDepositModal: false,
            showDepositRowModal: false,
            depositRow: {},
            depositModalIsOpen: false,
            fadeAnim: new Animated.Value(1),
            minHeight: 0,
            fadeAnimBiziboxTrialExpired: new Animated.Value(1),
            fadeAnimApproveDowngrade: new Animated.Value(1),
            showLastRowPopup: false,
            showApproveDowngrade: false,
            statusNotValid: false,
        }
        // //console.log(Platform)
        this.scrollX = new Animated.Value(0)
        this.headerChartX = new Animated.ValueXY()

        if (this.props && this.props.route && this.props?.route?.params && this.props?.route?.params?.openPopupAfterUpgrade) {
            delete this.props?.route?.params?.openPopupAfterUpgrade
        }
    }

    get isLoader() {
        const {isReady, inProgress} = this.state
        return !isReady || inProgress
    }

    get accountIdsForRequest() {
        const {selectedAccountIds, currentSelectedAccountId} = this.state
        return currentSelectedAccountId
            ? [currentSelectedAccountId]
            : selectedAccountIds
    }


    get selectedAccounts() {
        const {accounts} = this.props
        const selectedAccountIds = this.accountIdsForRequest
        const cacheKey = `${accounts && accounts.length ? accounts.length : 0}|${selectedAccountIds.join(',')}`
        if (!this._selectedAccountsCache) this._selectedAccountsCache = {key: null, value: []}
        if (this._selectedAccountsCache.key === cacheKey) return this._selectedAccountsCache.value
        const value = accounts.filter(a => selectedAccountIds.includes(a.companyAccountId))
        this._selectedAccountsCache = {key: cacheKey, value}
        return value
    }

    get selectedDeviantAccounts() {
        const isLight = (this.props.companyUi && this.props.companyUi.isLight)
        const sel = this.selectedAccounts
        const cacheKey = `${isLight ? '1' : '0'}|${sel.length}`
        if (!this._selectedDeviantCache) this._selectedDeviantCache = {key: null, value: []}
        if (this._selectedDeviantCache.key === cacheKey) return this._selectedDeviantCache.value
        const value = isLight
            ? sel.filter(a => a.accountBalance < a.creditLimit)
            : sel.filter(a => a.balanceUse < 0)
        this._selectedDeviantCache = {key: cacheKey, value}
        return value
    }

    get selectedHarigaDatetAccounts() {
        const {cashFlowAggregatedData} = this.state
        if (cashFlowAggregatedData) {
            return cashFlowAggregatedData.filter(
                d => d.accountUuid !== null && d.harigaDate !== null)
        } else {
            return []
        }
    }

    get hasHeaderAlert() {
        const {cashFlowAggregatedData} = this.state
        if (!cashFlowAggregatedData) {
            return false
        }

        if ((!this.selectedAccounts.length ||
                (!this.selectedHarigaDatetAccounts.length &&
                    !this.selectedDeviantAccounts.length)) &&
            !this.selectedNotUpdatedAccounts.length) {
            return false
        }

        return values(this.headerAlertState).some(v => v)
    }

    get headerAlertState() {
        const selectedAccounts = this.selectedAccounts
        const selectedDeviantAccounts = this.selectedDeviantAccounts
        const selectedHarigaDatetAccounts = this.selectedHarigaDatetAccounts

        const accountExceeded = selectedAccounts.length === 1 &&
            !selectedDeviantAccounts.length && selectedHarigaDatetAccounts.length

        const accountExceptionExpected = selectedAccounts.length === 1 &&
            selectedDeviantAccounts.length === 1

        const accountNicknameAccountException = selectedAccounts.length > 1 &&
            selectedDeviantAccounts.length === 1

        const xAccountsExceeded = selectedAccounts.length > 1 &&
            selectedDeviantAccounts.length > 1

        const expectedDateExceeded = selectedAccounts.length > 1 &&
            selectedHarigaDatetAccounts.length === 1 &&
            !selectedDeviantAccounts.length

        const expectedXExceeded = selectedAccounts.length > 1 &&
            selectedHarigaDatetAccounts.length > 1 &&
            !selectedDeviantAccounts.length

        return {
            accountExceeded: accountExceeded,
            accountExceptionExpected: accountExceptionExpected,
            accountNicknameAccountException: accountNicknameAccountException,
            xAccountsExceeded: xAccountsExceeded,
            expectedDateExceeded: expectedDateExceeded,
            expectedXExceeded: expectedXExceeded,
            isAccountNotUpdated: false,
            isSelectedNotUpdatedAccounts: this.selectedNotUpdatedAccounts.length >
                0,
        }
    }

    get selectedNotUpdatedAccounts() {
        return this.selectedAccounts.filter(
            a => !isToday(a.balanceLastUpdatedDate))
    }

    get xAccountsExceeded() {
        const selectedAccounts = this.selectedAccounts
        const selectedDeviantAccounts = this.selectedDeviantAccounts
        return selectedAccounts.length > 1 && selectedDeviantAccounts.length > 1
    }

    get accountTitle() {
        const {accountGroups, t, isRtl} = this.props
        const {selectedGroup} = this.state
        const selectedAccounts = this.selectedAccounts;

        if (!selectedAccounts.length) {
            return (
                <TouchableOpacity
                    style={cs(isRtl,
                        [commonStyles.row, commonStyles.alignItemsCenter],
                        commonStyles.rowReverse)}
                    onPress={this.handleOpenAccountsModal}
                >
                    <CustomIcon
                        name="plus"
                        size={10}
                        color={colors.blue7}
                    />
                    <View style={commonStyles.spaceDividerDouble}/>
                    <Text style={styles.bankAccountHeaderText}>{t(
                        'bankAccount:selectAccount')}</Text>
                </TouchableOpacity>
            )
        }

        const account = selectedAccounts[0]
        const currencySign = selectedGroup ? `(${getCurrencyChar(
            selectedGroup)})` : ''

        if (selectedAccounts.length === 1) {
            return (
                <TouchableOpacity
                    style={cs(isRtl,
                        [commonStyles.row, commonStyles.alignItemsCenter],
                        commonStyles.rowReverse)}
                    onPress={this.handleOpenAccountsModal}>
                    <AccountIcon account={account}/>
                    <Text
                        style={styles.bankAccountHeaderText}>{account.accountNickname} {currencySign}</Text>
                </TouchableOpacity>
            )
        }

        const title = selectedAccounts.every(a => a._isUpdated) && selectedAccounts.length ===
        accountGroups[selectedGroup].filter(a => a._isUpdated).length
            ? t('bankAccount:allAccounts')
            : t('bankAccount:multiSelection')

        return (
            <TouchableOpacity
                style={cs(isRtl, [commonStyles.row, commonStyles.alignItemsCenter],
                    commonStyles.rowReverse)}
                onPress={this.handleOpenAccountsModal}
            >
                <TextIcon
                    isRtl={isRtl}
                    text={`${title} ${currencySign}`}
                    textStyle={styles.bankAccountHeaderText}
                    iconName="wallet"
                    iconSize={14}
                    iconColor={colors.white}
                />
            </TouchableOpacity>
        )
    }

    get accountsCreditLimit() {
        return this.selectedAccounts.reduce((memo, account) => {
            return memo + account.creditLimit
        }, 0)
    }

    get accountsBalanceTotal() {
        const selectedAccounts = this.selectedAccounts;

        if (!selectedAccounts.length) {
            return 'false'
        }

        const total = selectedAccounts.reduce((memo, account) => {
            return memo + account.accountBalance
        }, 0)

        return total
    }

    get accountsBalance() {
        if (this.accountsBalanceTotal === 'false') {
            return 'false'
        } else {
            return `${numberFormat.format(
                Math.round(this.accountsBalanceTotal))}`
        }
    }

    get isLightNotUpdatedAccounts() {
        const {
            t,
        } = this.props
        const {
            statusToken,
            newTokenStatus,
        } = this.state
        const selectedNotUpdatedAccounts = this.selectedNotUpdatedAccounts;

        if (newTokenStatus && statusToken ===
            BANK_TOKEN_STATUS.INVALID_PASSWORD) {
            return (
                <TouchableOpacity
                    onPress={this.handleOpenUpdateTokenModal(
                        selectedNotUpdatedAccounts[0])}
                    style={__inlineStyles.s8iwcmb}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(17),
                        textAlign: 'right',
                    }}>
                        {'סיסמתך לבנק'} {t(
                        `bankName:${newTokenStatus.websiteTargetTypeId}`)} {'שגויה'}
                    </Text>
                    <Icon type="material-community" name="chevron-left" size={22} color={colors.blue32}/>
                </TouchableOpacity>
            )
        } else if (newTokenStatus && statusToken ===
            BANK_TOKEN_STATUS.PASSWORD_EXPIRED) {
            return (
                <TouchableOpacity
                    onPress={this.handleOpenUpdateTokenModal(
                        selectedNotUpdatedAccounts[0])}
                    style={__inlineStyles.s8iwcmb}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(17),
                        textAlign: 'right',
                    }}>
                        {'סיסמתך לבנק'} {t(
                        `bankName:${newTokenStatus.websiteTargetTypeId}`)} {'פגה'}
                    </Text>
                    <Icon name="chevron-left" size={22} color={colors.blue32}/>
                </TouchableOpacity>
            )
        } else if (newTokenStatus && statusToken ===
            BANK_TOKEN_STATUS.BLOCKED) {
            return (
                <View style={__inlineStyles.s54w08d}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(19),
                        textAlign: 'right',
                    }}>
                        {'החשבון חסום'}
                    </Text>
                    <TouchableOpacity onPress={this.lockedModalIsOpenShow}>
                        <Text style={{
                            color: '#007ebf',
                            fontFamily: fonts.regular,
                            fontSize: sp(15),
                            textAlign: 'left',
                            textDecorationLine: 'underline',
                            textDecorationStyle: 'solid',
                            textDecorationColor: '#007ebf',
                        }}>
                            {'שחרור חסימה'}
                        </Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (newTokenStatus && statusToken ===
            BANK_TOKEN_STATUS.AGREEMENT_REQUIRED) {
            return (
                <View style={__inlineStyles.s54w08d}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(16),
                        textAlign: 'right',
                    }}>
                        {'נדרש אישור הסכם שירות'}
                    </Text>
                    <TouchableOpacity onPress={this.handleOpenBankSite}>
                        <Text style={{
                            color: '#007ebf',
                            fontFamily: fonts.regular,
                            fontSize: sp(15),
                            textAlign: 'left',
                            textDecorationLine: 'underline',
                            textDecorationStyle: 'solid',
                            textDecorationColor: '#007ebf',
                        }}>
                            {'לאתר הבנק'}
                        </Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (newTokenStatus && statusToken ===
            BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS) {
            return (
                <View style={__inlineStyles.s8iwcmb}>
                    <Text style={{
                        color: '#ef3636',
                        fontFamily: fonts.bold,
                        fontSize: sp(15),
                        textAlign: 'right',
                    }}>
                        {'סיסמה שגויה. אנא פנו למנהל המערכת'}
                    </Text>
                </View>
            )
        } else {
            return (<Text style={{
                color: '#229f88',
                fontFamily: fonts.bold,
                fontSize: sp(18),
                textAlign: 'left',
            }}>
                הסיסמאות תקינות
            </Text>)
        }
    }

    componentDidMount() {
        this.backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', this.handleBackPress)
        this._mounted = true
        this.onSetDates(this.state.dateFrom, this.state.dateTill, true)
        const timeoutAcc = this.props?.route?.params?.timeoutAcc
        let time = 0
        if (timeoutAcc) {
            time = IS_IOS ? 1500 : 2000
            delete this.props?.route?.params?.timeoutAcc
        }
        setTimeout(() => {
            this.selectDefaultAccounts()
        }, time)
        setTimeout(() => {
            this.setState({
                isLayoutCompleted: true,
            })
        }, 20)
    }

    // arraysEqualBy = (a, b, key = 'bankAccountId') => {
    //     if (a.length !== b.length) return false;
    //     const m = new Map(b.map(o => [o[key], JSON.stringify(o)]));
    //     return a.every(o => m.get(o[key]) === JSON.stringify(o));
    // };
    //
    // componentDidUpdate(prevProps) {
    //     const prevSelected = prevProps.currentCompanyId;
    //     const nextSelected = this.props.currentCompanyId;
    //     if(prevSelected === nextSelected) return;
    //     if(prevSelected !== nextSelected){
    //         // if (!this.arraysEqualBy(prevProps.accounts, this.props.accounts)) {
    //         //     console.log('----------')
    //         //     this._mounted = true
    //         //     this.onSetDates(this.state.dateFrom, this.state.dateTill, true)
    //         //     const timeoutAcc = this.props?.route?.params?.timeoutAcc
    //         //     if (timeoutAcc) {
    //         //         delete this.props?.route?.params?.timeoutAcc
    //         //     }
    //         //     this.selectDefaultAccounts()
    //         //     setTimeout(() => {
    //         //         this.setState({
    //         //             isLayoutCompleted: true,
    //         //         })
    //         //     }, 20)
    //         // }
    //     }
    //
    //
    //
    // }


    handleBackPress = () => {
        this.props.dispatch(setOpenedBottomSheet(false))

        goToBack(this.props.navigation)
        return true
    }

    componentWillUnmount() {
        if (this.backHandlerSubscription && this.backHandlerSubscription.remove) {
            this.backHandlerSubscription.remove()
        }
        this._mounted = false
    }

    handleSetHeaderHeight = (e) => {
        this.setState({
            headerMaxHeight: e.nativeEvent.layout.height,
            isLayoutComplete: true,
            scrollAnim: new Animated.Value(
                IS_IOS ? -e.nativeEvent.layout.height : 0),
        })
    }

    setStatusToken = (status) => {
        this.setState({
            statusNotValid: status,
        })
    }

    selectDefaultAccounts = () => {
        const {selectedAccountIds, selectedGroup} = this.state
        const {accountGroups} = this.props
        if (!accountGroups || !Object.keys(accountGroups).length) {
            return
        }

        const findIdsToSelect = (currency) => {
            currency = currency && currency.toLowerCase()
            const hasUpdatedAccount = accountGroups[currency].some(
                a => a._isUpdated)

            if (hasUpdatedAccount) {
                const selectedIds = accountGroups[currency].filter(
                    a => a._isUpdated).map(a => a.companyAccountId)
                this.handleSelectAccounts(currency, selectedIds)
            } else {
                const accountId = accountGroups[currency][0].companyAccountId
                this.setState({
                    ...getAccountIdForSelection(currency, accountId,
                        selectedAccountIds, selectedGroup),
                })
            }
            setTimeout(() => {
                return this.getScreenData()
            }, 1000)
        }

        if (accountGroups.hasOwnProperty(
            DEFAULT_PRIMARY_CURRENCY)) {
            return findIdsToSelect(
                DEFAULT_PRIMARY_CURRENCY)
        }
        return findIdsToSelect(Object.keys(accountGroups)[0])
    }

    handleSelectAccounts = (selectedGroup, selectedAccountIds = [], fn) => {
        this.setState({
            selectedAccountIds,
            selectedGroup,
            currentSelectedAccountId: null,
        }, () => {
            if (typeof fn === 'function') {
                return fn()
            }
        })
    }

    handleForceSelectAccount = (id) => {
        this.setState(
            {
                selectedAccountIds: [id],
                alertDetailsIsOpen: false,
            },
            this.handleApplySelectedAccounts,
        )
    }

    handleCloseAccountsModal = () => this.setState(
        {accountsModalIsOpen: false})

    handleOpenAccountsModal = () => this.setState({
        accountsModalIsOpen: true,
        selectedAccountIdsSave: JSON.parse(
            JSON.stringify(this.state.selectedAccountIds)),
        selectedGroupSave: JSON.parse(JSON.stringify(this.state.selectedGroup)),
    })

    handleCloseSelectedAccounts = () => {
        this.setState({
            accountsModalIsOpen: false,
            selectedAccountIds: JSON.parse(
                JSON.stringify(this.state.selectedAccountIdsSave)),
            selectedGroup: JSON.parse(
                JSON.stringify(this.state.selectedGroupSave)),
        })
    }

    handleApplySelectedAccounts = () => {
        this.props.dispatch(selectAccounts(this.state.selectedAccountIds))
        this.handleCloseAccountsModal()
        this.getScreenData()
    }

    getAggregateData = () => {
        const {currentCompanyId, accounts} = this.props
        const balanceLastUpdatedDate = accounts.find(
            (element) => element.companyAccountId ===
                this.accountIdsForRequest[0]).balanceLastUpdatedDate

        return cashFlowAggregateDataApi.post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateFrom: AppTimezone.moment(balanceLastUpdatedDate)
                    .subtract(2, 'day')
                    .toISOString(),
                dateTill: AppTimezone.moment(balanceLastUpdatedDate)
                    .add(5, 'day')
                    .toISOString(),
                expence: -1,
            },
        })
    }

    setStates = (params) => () => {
        this.setState(params)
    }

    getAggregateDataType = (dateFrom, dateTill) => {
        const {typePie} = this.state

        return new Api({endpoint: `account/${typePie}/aggregate`}).post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                dateFrom: dateFrom,
                dateTill: dateTill,
            },
        })
    }

    getFinancialData = () => {
        return new Api({endpoint: 'over-view/cfl/financial-data'}).post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                dateFrom: null,
                dateTill: null,
            },
        })
    }

    getBankTrans = () => {
        const {currentCompanyId} = this.props
        return new Api({endpoint: 'account/cfl/bank-trans'}).post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateFrom: AppTimezone.moment()
                    .subtract(30, 'day')
                    .toISOString(),
                dateTill: AppTimezone.moment().toISOString(),
            },
        })
    }

    getBankTransPeulotToday = () => {
        const {currentCompanyId} = this.props
        return new Api(
            {endpoint: 'account/cfl/bank-trans-peulot-today'}).post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateTill: null,
            },
        })
    }

    getChartData = () => {
        const {dispatch, currentCompanyId, accounts} = this.props
        const balanceLastUpdatedDate = accounts.find(
            (element) => element.companyAccountId ===
                this.accountIdsForRequest[0])
        if (this.props.companyUi.isLight) {
            return dispatch(getCashFlowBalanceChartData({
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateFrom: AppTimezone.moment()
                    .subtract(30, 'day')
                    .toISOString(),
                dateTill: AppTimezone.moment().toISOString(),
            }))
        } else {
            return dispatch(getCashFlowBalanceChartData({
                companyAccountIds: this.accountIdsForRequest,
                companyId: currentCompanyId,
                dateFrom: AppTimezone.moment(balanceLastUpdatedDate)
                    .subtract(2, 'day')
                    .toISOString(),
                dateTill: AppTimezone.moment(balanceLastUpdatedDate)
                    .add(5, 'day')
                    .toISOString(),
            }))
        }
    }

    getData = (ws) => {
        return new Promise((resolve, reject) => {
            ws
                .then((data) => {
                    resolve(data)
                })
                .catch(() => {
                    resolve(null)
                })
        })
    }

    getScreenData = (isLoader = true) => {
        const {t, accounts, currentCompanyId} = this.props
        const selectedNotUpdatedAccounts = this.selectedNotUpdatedAccounts;

        if (isLoader) {
            this.setState({
                inProgress: true,
                isLayoutComplete: false,
                progressPies: true,
            })
        } else {
            this.setState({
                inProgress: true,
                progressPies: true,
            })
        }

        if (selectedNotUpdatedAccounts.length) {
            getStatusTokenTypeApi.post({
                body: {
                    companyId: currentCompanyId,
                    tokens: [selectedNotUpdatedAccounts[0].token],
                },
            })
                .then(([newTokenStatus]) => {
                    const statusCode = BankTokenService.getTokenStatusCode(
                        newTokenStatus.tokenStatus)
                    this.setState({
                        newTokenStatus,
                        statusToken: statusCode,
                    })
                })
                .catch(() => this.setState({inProgress: false}))
        }
        const tasks = this.getChartData()
        return this.getData(tasks)
            .then((data) => {
                // //console.log(data)
                if (this._mounted) {
                    this.setState({
                        accountBalanceChartData: data,
                    })
                    const tasksAggregateData = this.getAggregateData()
                    return this.getData(tasksAggregateData)
                }
            })
            .then((data) => {
                if (this._mounted) {
                    this.setState({
                        cashFlowAggregatedData: data,
                    })
                    const tasksAggregateDataType = this.getAggregateDataType(
                        this.state.dateFrom, this.state.dateTill)
                    return this.getData(tasksAggregateDataType)
                }
            })
            .then((data) => {
                if (this._mounted) {
                    if (data) {
                        if (!data.expenses && !data.incomes &&
                            !data.totalExpenses && !data.totalIncomes) {
                            this.setState({
                                aggregateDataType: {
                                    expenses: [],
                                    incomes: [],
                                    totalExpenses: null,
                                    totalIncomes: null,
                                },
                                progressPies: false,
                            })
                        } else {
                            if (data.incomes && data.incomes.length) {
                                data.incomes.forEach((item) => {
                                    item.pressed = true
                                    item.prc = item.dateTotals[0].prc
                                })
                            }
                            if (data.expenses && data.expenses.length) {
                                data.expenses.forEach((item) => {
                                    item.pressed = true
                                    item.prc = item.dateTotals[0].prc
                                })
                            }
                            this.setState({
                                aggregateDataType: data,
                                progressPies: false,
                            })
                        }
                    } else {
                        this.setState({
                            aggregateDataType: {
                                expenses: [],
                                incomes: [],
                                totalExpenses: null,
                                totalIncomes: null,
                            },
                            progressPies: false,
                        })
                    }
                    setTimeout(() => {
                        if (this.scrollView) {
                            if (!this.props.isRtl) {
                                this.scrollView.scrollToEnd(
                                    {animated: true})
                            } else {
                                this.scrollView.scrollTo({
                                    animated: true,
                                    x: 0,
                                })
                            }
                        }
                    }, 10)
                    const tasksFinancialData = this.getFinancialData()
                    return this.getData(tasksFinancialData)
                }
            })
            .then((data) => {
                if (this._mounted) {
                    if (data) {
                        this.setState({
                            financialData: data,
                        })
                    } else {
                        this.setState({
                            financialData: {},
                        })
                    }
                    const tasksLast = [
                        this.getBankTrans(),
                        this.getBankTransPeulotToday()]
                    return Promise.all(tasksLast)
                }
            })
            .then((data) => {
                if (this._mounted) {
                    let getBankTrans = data[0]
                    let getBankTransPeulotToday = data[1]
                    getBankTransPeulotToday.sort((a, b) => a.rowNum - b.rowNum)
                    getBankTrans.bankTransList.sort((a, b) => a.rowNum - b.rowNum)

                    if (getBankTransPeulotToday.length) {
                        getBankTransPeulotToday = [
                            {
                                title: 'היום (לא סופי)',
                                data: getBankTransPeulotToday.map((trans) => {
                                    return Object.assign(trans, {
                                        account: accounts.find(
                                            a => a.companyAccountId ===
                                                trans.companyAccountId),
                                    })
                                }),
                            }]
                    }
                    if (getBankTrans.bankTransList &&
                        getBankTrans.bankTransList.length) {
                        getBankTrans.bankTransList = getBankTrans.bankTransList.reduce(
                            (memo, trans) => {
                                const title = dateToFromNowDaily(trans.transDate, t,
                                    'DD/MM')
                                trans.account = accounts.find(
                                    a => a.companyAccountId ===
                                        trans.companyAccountId)
                                const oldIndex = memo.findIndex(
                                    item => item.title === title)
                                if (oldIndex > -1) {
                                    memo[oldIndex].data.push(trans)
                                } else {
                                    memo.push({
                                        title,
                                        data: [trans],
                                    })
                                }
                                return memo
                            }, [])
                    }

                    let bankTrans = getBankTransPeulotToday.concat(
                        getBankTrans.bankTransList)
                    this.headerChartX.setValue({x: 0, y: 0})
                    this.setState({
                        bankTrans: bankTrans,
                        inProgress: false,
                    })

                    getAccountCflTransTypeApi.post(
                        {body: {uuid: currentCompanyId}})
                        .then(da => {
                            this.setState({categoriesArr: da})
                        })
                }
            })
            .catch((err) => {
                this.headerChartX.setValue({x: 0, y: 0})
                if (this._mounted) {
                    this.setState({
                        bankTrans: [],
                        inProgress: false,
                        error: getErrText(err),
                    })
                }
            })
    }

    handleToggleAlertDetails = () => {
        this.setState({ alertDetailsIsOpen: !this.state.alertDetailsIsOpen })
    }

    linkToPage = (page) => () => {
        const {navigation} = this.props
        if (page === CASH_FLOW || page === BANK_ACCOUNTS) {
            const selectedAccounts = this.selectedAccounts.map(
                a => a.companyAccountId)
            goTo(navigation, page, {
                selectedAccountIds: selectedAccounts,
            })
        } else {
            goTo(navigation, page)
        }
    }

    linkToPageCASHFLOW = (id) => {
        const {navigation} = this.props
        if (this.props.companyUi.isLight) {
            this.handleForceSelectAccount(id)
        } else {
            const selectedAccounts = [id]
            goTo(navigation, 'CASH_FLOW', {
                selectedAccountIds: selectedAccounts,
            })
        }
    }

    linkToPageCASHFLOWAlerts = (id) => {
        const {navigation} = this.props
        const selectedAccounts = [id]
        goTo(navigation, 'CASH_FLOW', {
            selectedAccountIds: selectedAccounts,
        })
    }

    setCheckTitleMarks = (state) => () => {
        this.setState({
            aggregateDataType: {
                expenses: [],
                incomes: [],
                totalExpenses: null,
                totalIncomes: null,
            },
            currentOpenItemIndex: null,
            typePie: (state) ? 'PAYMENT_DESC' : 'TRANS_TYPE',
            transTypeWidth: !state ? ((winWidth / 2)) : 0,
            paymentDescWidth: state ? ((winWidth / 2)) : 0,
            progressPies: true,
        }, () => {
            setTimeout(() => {
                this.getAggregateDataType(this.state.dateFrom,
                    this.state.dateTill)
                    .then((data) => {
                        if (data) {
                            if (!data.expenses && !data.incomes &&
                                !data.totalExpenses && !data.totalIncomes) {
                                this.setState({
                                    aggregateDataType: {
                                        expenses: [],
                                        incomes: [],
                                        totalExpenses: null,
                                        totalIncomes: null,
                                    },
                                    progressPies: false,
                                })
                            } else {
                                if (data.incomes && data.incomes.length) {
                                    data.incomes.forEach((item) => {
                                        item.pressed = true
                                        item.prc = item.dateTotals[0].prc
                                    })
                                }
                                if (data.expenses && data.expenses.length) {
                                    data.expenses.forEach((item) => {
                                        item.pressed = true
                                        item.prc = item.dateTotals[0].prc
                                    })
                                }
                                this.setState({
                                    aggregateDataType: data,
                                    progressPies: false,
                                })
                            }
                        } else {
                            this.setState({
                                aggregateDataType: {
                                    expenses: [],
                                    incomes: [],
                                    totalExpenses: null,
                                    totalIncomes: null,
                                },
                                progressPies: false,
                            })
                        }
                        setTimeout(() => {
                            if (this.scrollView) {
                                if (!this.props.isRtl) {
                                    this.scrollView.scrollToEnd(
                                        {animated: true})
                                } else {
                                    this.scrollView.scrollTo({
                                        animated: true,
                                        x: 0,
                                    })
                                }
                            }
                        }, 10)
                    })
                    .catch(() => {
                        this.setState({
                            aggregateDataType: {
                                expenses: [],
                                incomes: [],
                                totalExpenses: null,
                                totalIncomes: null,
                            },
                        })
                        setTimeout(() => {
                            if (this.scrollView) {
                                if (!this.props.isRtl) {
                                    this.scrollView.scrollToEnd(
                                        {animated: true})
                                } else {
                                    this.scrollView.scrollTo({
                                        animated: true,
                                        x: 0,
                                    })
                                }
                            }
                        }, 10)
                    }, 100)
            }, 10)
        })
    }

    handleItemToggle = (index) => () => {
        const {currentOpenItemIndex} = this.state
        this.setState({
            currentOpenItemIndex: currentOpenItemIndex === index
                ? null
                : index,
        })
    }

    pressItemPie = (income, index) => {
        const {currentOpenItemIndex, typePieChooseExpense} = this.state
        if ((income && !typePieChooseExpense) ||
            (!income && typePieChooseExpense)) {
            this.setState({
                currentOpenItemIndex: currentOpenItemIndex === index
                    ? null
                    : index,
            })
        }
    }

    _renderItem = ({item, index}) => {
        const {
            isRtl,
        } = this.props

        const total = (!item.hova)
            ? getFormattedValueArray(item.total)
            : getFormattedValueArray(item.total * (-1))
        const numberStyle = !item.hova
            ? {color: colors.green4}
            : {color: colors.red2}
        const withinRowStyles = cs(isRtl, commonStyles.row,
            commonStyles.rowReverse)

        return (
            <View style={[
                styles.dataRow, {
                    justifyContent: 'center',
                    alignItems: 'center',
                    alignSelf: 'center',
                    alignContent: 'center',
                }]}>
                <View style={[withinRowStyles]}>
                    <View style={cs(!isRtl, commonStyles.row,
                        [commonStyles.rowReverse], {
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            alignContent: 'center',
                            justifyContent: 'flex-end',
                        })}>
                        <Text
                            style={{
                                fontSize: sp(16),
                                color: colors.blue7,
                                fontFamily: fonts.semiBold,
                            }}
                            numberOfLines={1}
                            ellipsizeMode="tail">
                            {item.account.bankAccountId}
                        </Text>
                        <View style={commonStyles.spaceDivider}/>
                        <AccountIcon account={item.account}/>
                    </View>
                    <View style={__inlineStyles.s1y5xp16}/>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{
                            flex: 1,
                            fontSize: sp(16),
                            color: '#0f3860',
                            textAlign: 'right',
                            fontFamily: fonts.semiBold,
                        }}>
                        {item.mainDesc}
                    </Text>
                    <View style={__inlineStyles.s1y5xp16}/>
                    <Text
                        style={[
                            numberStyle, {
                                flex: 1,
                                fontSize: sp(16),
                                fontFamily: fonts.semiBold,
                                textAlign: 'left',
                            }]}
                        numberOfLines={1}
                        ellipsizeMode="tail">
                        {total[0]}.{total[1]}</Text>
                </View>
            </View>
        )
    }

    renderItemSeparator = () => <View style={styles.dataRowSeparator}/>
    getItemLayout = (data, index) => ({length: DATA_ROW_HEIGHT, offset: DATA_ROW_HEIGHT * index, index})

    handleSetRef = (ref) => {
        this.listRef = ref
    }

    renderDetailsDataSectionHeader = ({section}) => {
        return <DataListSectionHeader section={section}/>
    }

    renderFakeHeader = () => {
        return <Animated.View
            style={__inlineStyles.si8izjc}
        />
    }

    navigationInChecks = () => {
        const {
            financialData,
        } = this.state
        if (this.props.companyUi.isLight) {
            if (this.props.companyUi.trialBlocked) {
                this.setState({
                    showLastRowPopup: false,
                    showtrialBlocked: true,
                })
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    trialBlockedPopup: true
                }))
            } else {
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    trialBlockedPopup: false
                }))
                this.setState({
                    showLastRowPopup: false,
                    showtrialBlocked: false,
                })
                goTo(this.props.navigation, PACKAGES)
            }
        } else {
            if (financialData.inChecks !== 0) {
                goTo(this.props.navigation, CHECKS, {
                    paramsLink: {
                        checksMobileState: 'in-checks',
                        selectedGroup: this.state.selectedGroup,
                        selectedAccountIds: this.state.selectedAccountIds,
                    },
                })
            }
        }
    }

    navigationOutChecks = () => {
        const {
            financialData,
        } = this.state
        if (this.props.companyUi.isLight) {
            if (this.props.companyUi.trialBlocked) {
                this.setState({
                    showLastRowPopup: false,
                    showtrialBlocked: true,
                })
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    trialBlockedPopup: true
                }))
            } else {
                this.setState({
                    showLastRowPopup: false,
                    showtrialBlocked: false,
                })
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    trialBlockedPopup: false
                }))
                goTo(this.props.navigation, PACKAGES)
            }
        } else {
            if (financialData.outChecks !== 0) {
                goTo(this.props.navigation, CHECKS, {
                    paramsLink: {
                        checksMobileState: 'out-checks',
                        selectedGroup: this.state.selectedGroup,
                        selectedAccountIds: this.state.selectedAccountIds,
                    },
                })
            }
        }
    }

    navigationMishmeretBabank = () => {
        const {
            financialData,
        } = this.state
        if (financialData.mishmeretBabank !== 0) {
            goTo(this.props.navigation, CHECKS, {
                paramsLink: {
                    queryStatus: 'mishmeret_babank',
                    checksMobileState: 'in-checks',
                    selectedGroup: this.state.selectedGroup,
                    selectedAccountIds: this.state.selectedAccountIds,
                },
            })
        }
    }

    navigationLenicaion = () => {
        const {
            financialData,
        } = this.state
        if (financialData.lenicaion !== 0) {
            goTo(this.props.navigation, CHECKS, {
                paramsLink: {
                    queryStatus: 'lenicaion',
                    checksMobileState: 'in-checks',
                    selectedGroup: this.state.selectedGroup,
                    selectedAccountIds: this.state.selectedAccountIds,
                },
            })
        }
    }

    navigationCreditCard = () => {
        const {
            financialData,
        } = this.state
        if (financialData.creditCard !== 0) {
            goTo(this.props.navigation, CREDIT_CARD, {
                paramsLink: {
                    selectedAccountIds: this.state.selectedAccountIds,
                },
            })
        }
    }

    navigationSlika = () => {
        const {
            financialData,
        } = this.state
        if (financialData.slika !== 0) {
            goTo(this.props.navigation, SLIKA)
        }
    }

    goToMatch = () => {
        const selectedAccounts = JSON.parse(
            JSON.stringify(this.selectedAccounts))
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

    setDatesCalendarOpen = () => {
        this.setState({calendarModalIsOpen: true})
    }

    setDatesCalendarClose = () => this.setState({calendarModalIsOpen: false})

    onSetDates = (dateFrom, dateTill, isDef) => {
        const isStartMonth = (AppTimezone.moment(dateFrom)
                .isSame(AppTimezone.moment().startOf('month').format('YYYY-MM-DD'),
                    'year') && AppTimezone.moment(dateFrom)
                .isSame(AppTimezone.moment().startOf('month').format('YYYY-MM-DD'),
                    'month') && AppTimezone.moment(dateTill)
                .isSame(AppTimezone.moment().format('YYYY-MM-DD'), 'year') &&
            AppTimezone.moment(dateTill)
                .isSame(AppTimezone.moment().format('YYYY-MM-DD'), 'month'))
        const isLastMonth = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .startOf('month')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .startOf('month')
                .format('YYYY-MM-DD'), 'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .endOf('month')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .endOf('month')
                .format('YYYY-MM-DD'), 'month'))
        const isFromStartYear = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('year').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('year').format('YYYY-MM-DD'),
                'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'month'))
        const isLastYear = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .startOf('year')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .startOf('year')
                .format('YYYY-MM-DD'), 'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .endOf('year')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .endOf('year')
                .format('YYYY-MM-DD'), 'month'))
        let stateTextMonth = ''
        if (isStartMonth) {
            stateTextMonth = 'מתחילת החודש'
        } else if (isLastMonth) {
            stateTextMonth = 'חודש קודם'
        } else if (isFromStartYear) {
            stateTextMonth = 'מתחילת השנה'
        } else if (isLastYear) {
            stateTextMonth = 'שנה שעברה'
        } else {
            stateTextMonth = LocaleConfig.locales.he.monthNames[parseFloat(
                    AppTimezone.moment(dateFrom).format('MM')) - 1] + ' ' +
                AppTimezone.moment(dateFrom).format('YYYY') +
                ' - ' + LocaleConfig.locales.he.monthNames[parseFloat(
                    AppTimezone.moment(dateTill).format('MM')) - 1] + ' ' +
                AppTimezone.moment(dateTill).format('YYYY')
        }
        if (isDef) {
            stateTextMonth = 'בחרו טווח תאריכים'
        }
        this.setState({
            dateFrom: dateFrom,
            dateTill: dateTill,
            stateTextMonth: stateTextMonth,
        })
        if (this.state.calendarModalIsOpen) {
            this.setDatesCalendarClose()
            const tasksAggregateDataType = this.getAggregateDataType(
                AppTimezone.moment(dateFrom).valueOf(),
                AppTimezone.moment(dateTill).valueOf())
            this.getData(tasksAggregateDataType)
                .then((data) => {
                    if (this._mounted) {
                        if (data) {
                            if (!data.expenses && !data.incomes &&
                                !data.totalExpenses && !data.totalIncomes) {
                                this.setState({
                                    aggregateDataType: {
                                        expenses: [],
                                        incomes: [],
                                        totalExpenses: null,
                                        totalIncomes: null,
                                    },
                                })
                            } else {
                                if (data.incomes && data.incomes.length) {
                                    data.incomes.forEach((item) => {
                                        item.pressed = true
                                        item.prc = item.dateTotals[0].prc
                                    })
                                }
                                if (data.expenses && data.expenses.length) {
                                    data.expenses.forEach((item) => {
                                        item.pressed = true
                                        item.prc = item.dateTotals[0].prc
                                    })
                                }
                                this.setState({
                                    aggregateDataType: data,
                                })
                            }
                        } else {
                            this.setState({
                                aggregateDataType: {
                                    expenses: [],
                                    incomes: [],
                                    totalExpenses: null,
                                    totalIncomes: null,
                                },
                            })
                        }
                        setTimeout(() => {
                            if (this.scrollView) {
                                if (!this.props.isRtl) {
                                    this.scrollView.scrollToEnd(
                                        {animated: true})
                                } else {
                                    this.scrollView.scrollTo({
                                        animated: true,
                                        x: 0,
                                    })
                                }
                            }
                        }, 10)
                    }
                })
        }
    }

    openLoans = () => {
        this.setState({loanModalIsOpen: true})
        this.getData(getLoanDetailsApi.post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                dateFrom: null,
                dateTill: null,
            },
        }))
            .then((data) => {
                // console.log(data)
                this.setState({
                    loans: data,
                })
            })
    }

    deleteRowLoan = () => {
        this.setState({
            deleteLoanModal: false,
        })
        setTimeout(() => {
            this.setState({
                showLoanRowModal: false,
            })
        }, 200)
        this.getData(deleteRowLoanApi.post({
            body: {
                companyAccountId: this.state.loanRow.companyAccountId,
                id: this.state.loanRow.loanId,
            },
        }))
            .then(() => {
                this.setState({
                    loanRow: {},
                }, this.openLoans())
                const tasksFinancialData = this.getFinancialData()
                return this.getData(tasksFinancialData)
                    .then((da) => {
                        if (da) {
                            this.setState({
                                financialData: da,
                            })
                        } else {
                            this.setState({
                                financialData: {},
                            })
                        }
                    })
            })
    }

    openDeposit = () => {
        this.setState({depositModalIsOpen: true})
        this.getData(getDepositDetailsApi.post({
            body: this.accountIdsForRequest.map((item) => {
                return {
                    'uuid': item,
                }
            }),
        }))
            .then((data) => {
                // console.log(data)
                this.setState({
                    deposit: data,
                })
            })
    }

    deleteRowDeposit = () => {
        this.setState({
            deleteDepositModal: false,
        })
        setTimeout(() => {
            this.setState({
                showDepositRowModal: false,
            })
        }, 200)
        this.getData(deleteRowDepositApi.post({
            body: {
                companyAccountId: this.state.depositRow.companyAccountId,
                id: this.state.depositRow.depositId,
            },
        }))
            .then(() => {
                this.setState({
                    depositRow: {},
                }, this.openDeposit())

                const tasksFinancialData = this.getFinancialData()
                return this.getData(tasksFinancialData)
                    .then((data) => {
                        if (data) {
                            this.setState({
                                financialData: data,
                            })
                        } else {
                            this.setState({
                                financialData: {},
                            })
                        }
                    })
            })
    }

    _onRefresh = () => {
        this.setState({refreshing: true})
        this.getScreenData()
        setTimeout(() => {
            this.setState({refreshing: false})
        }, 1000)
    }

    animatedTime = () => {
        const {
            fadeAnim,
        } = this.state
        Animated.timing(
            fadeAnim,
            {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            },
        ).start(() => {
            this.props.dispatch(setAlerts({
                ...this.props.alerts,
                showAlertPopupCompany: false
            }))
        })
    }

    animatedTimeSuc = () => {
        const {
            fadeAnimUpgrade,
        } = this.state
        Animated.timing(
            fadeAnimUpgrade,
            {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            },
        ).start(() => {
            this.setState({openPopupAfterUpgrade: false})
        })
    }

    animatedTimeBiziboxTrialExpired = () => {
        if (this.props.companyUi.trialBlockedPopup) {
            this.props.dispatch(setCompanyUi({
                ...this.props.companyUi,
                trialBlockedPopup: false
            }))
            this.setState({
                showLastRowPopup: false,
                showtrialBlocked: false,
            })
        } else {
            const {
                fadeAnimBiziboxTrialExpired,
            } = this.state
            Animated.timing(
                fadeAnimBiziboxTrialExpired,
                {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                },
            ).start(() => {
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    biziboxTrialExpired: false
                }))
                this.setState({
                    showLastRowPopup: false,
                })
            })
        }
    }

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

    handleOpenBankSite = () => {
        const link = PASSWORD_RECOVERY_LINKS[this.state.newTokenStatus.websiteTargetTypeId]
        Linking.canOpenURL(link)
            .then(s => {
                if (s) {
                    Linking.openURL(
                        PASSWORD_RECOVERY_LINKS[this.state.newTokenStatus.websiteTargetTypeId])
                }
            })
    }

    lockedModalIsOpenShow = () => {
        this.setState({
            lockedModalIsOpen: true,
        })
    }
    lockedModalIsOpenClose = () => {
        this.setState({
            lockedModalIsOpen: false,
        })
    }

    approveUpgrade = () => {
        const {currentCompanyId, dispatch} = this.props
        const thisCompany = (!this.props.companies ||
            !this.props.companies.length) ? {} : (this.props.companies.find(
            c => c.companyId === currentCompanyId) ? this.props.companies.find(
            c => c.companyId === currentCompanyId) : {})
        const showLastRowPopup = thisCompany.billingAccountId !==
            '00000000-0000-0000-0000-000000000000'
        if (this.state.showtrialBlocked && this.props.companyUi.trialBlockedPopup &&
            thisCompany.billingAccountId ===
            '00000000-0000-0000-0000-000000000000') {
            this.animatedTimeBiziboxTrialExpired()
            goTo(this.props.navigation, 'SETTINGS', {
                paramsLinkAddCard: {
                    addCard: PAYMENTS_TO_BIZIBOX_TAB,
                },
            })
        } else {
            this.setState({
                showLastRowPopup: true,
            })
            approveUpgradeApi.post({
                body: {
                    uuid: currentCompanyId,
                },
            })
                .then(() => {
                    if (showLastRowPopup) {
                        Promise.all([
                            dispatch(getCompanies()),
                        ])
                            .then(() => dispatch(selectCompany(currentCompanyId)))
                            .then(() => dispatch(getAccounts()))
                            .then(() => {
                                this.animatedTimeBiziboxTrialExpired()
                                const thisComp = (!this.props.companies ||
                                    !this.props.companies.length)
                                    ? {}
                                    : (this.props.companies.find(c => c.companyId ===
                                        this.props.currentCompanyId)
                                        ? this.props.companies.find(c => c.companyId ===
                                            this.props.currentCompanyId)
                                        : {})
                                const billingAccountId = thisComp.billingAccountId ===
                                    '00000000-0000-0000-0000-000000000000'
                                if (billingAccountId) {
                                    goTo(this.props.navigation, 'SETTINGS', {
                                        paramsLinkAddCard: {
                                            addCard: PAYMENTS_TO_BIZIBOX_TAB,
                                        },
                                    })
                                }
                            })
                            .catch(() => {
                            })
                    } else {
                        this.animatedTimeBiziboxTrialExpired()
                        goTo(this.props.navigation, 'SETTINGS', {
                            paramsLinkAddCard: {
                                addCard: PAYMENTS_TO_BIZIBOX_TAB,
                            },
                        })
                    }
                })
                .catch(() => {
                })
        }
    }

    denyUpgrade = () => {
        const {currentCompanyId, dispatch} = this.props

        denyUpgradeApi.post({
            body: {
                uuid: currentCompanyId,
            },
        })
            .then(() => {
                Promise.all([
                    dispatch(getCompanies()),
                ])
                    .then(() => dispatch(selectCompany(currentCompanyId)))
                    .then(() => dispatch(getAccounts()))
                    .catch(() => {
                        this.animatedTimeBiziboxTrialExpired()
                    })
            })
            .catch(() => {

            })
    }

    approveDowngrade = () => {
        const {currentCompanyId} = this.props

        approveDowngradeApi.post({
            body: {
                uuid: currentCompanyId,
            },
        })
            .then(() => {
                const {
                    fadeAnimApproveDowngrade,
                } = this.state
                Animated.timing(
                    fadeAnimApproveDowngrade,
                    {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    },
                ).start(() => {
                    this.setState({
                        showApproveDowngrade: false,
                    })
                    this.props.dispatch(setCompanyUi({
                        ...this.props.companyUi,
                        biziboxDowngradeDate: false
                    }))
                })
            })
            .catch(() => {
                const {
                    fadeAnimApproveDowngrade,
                } = this.state
                Animated.timing(
                    fadeAnimApproveDowngrade,
                    {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    },
                ).start(() => {
                    this.setState({
                        showApproveDowngrade: false,
                    })
                    this.props.dispatch(setCompanyUi({
                        ...this.props.companyUi,
                        biziboxDowngradeDate: false
                    }))
                })
            })
    }

    markRow = (item, index, isExpense) => () => {
        const {aggregateDataType} = this.state
        const aggregateDataTypeCopy = Object.assign({}, aggregateDataType)
        if (isExpense) {
            aggregateDataTypeCopy.expenses[index].pressed = !aggregateDataTypeCopy.expenses[index].pressed
            const arrFiltered = aggregateDataTypeCopy.expenses.filter(
                it => it.pressed)
            const isChanged = arrFiltered.length !==
                aggregateDataType.expenses.length
            const totalSums = arrFiltered.reduce(
                (sum, it) => sum + it.dateTotals[0].total, 0)
            aggregateDataTypeCopy.expenses.forEach((it) => {
                it.prc = !isChanged ? it.dateTotals[0].prc : Math.round(
                    it.dateTotals[0].total / (totalSums / 100))
            })
        } else {
            aggregateDataTypeCopy.incomes[index].pressed = !aggregateDataTypeCopy.incomes[index].pressed
            const arrFiltered = aggregateDataTypeCopy.incomes.filter(
                it => it.pressed)
            const isChanged = arrFiltered.length !==
                aggregateDataType.incomes.length
            const totalSums = arrFiltered.reduce(
                (sum, it) => sum + it.dateTotals[0].total, 0)
            aggregateDataTypeCopy.incomes.forEach((it) => {
                it.prc = !isChanged ? it.dateTotals[0].prc : Math.round(
                    it.dateTotals[0].total / (totalSums / 100))
            })
        }
        this.setState({
            currentOpenItemIndex: null,
            aggregateDataType: aggregateDataTypeCopy,
        })
    }

    openPopUp = (item, index, isExpense) => () => {
        console.log('openPopUp')
        const {typePie, dateFrom, dateTill} = this.state

        this.setState({
            progressModalDetails: true,
            dataPopUpDetails: Object.assign({
                hova: isExpense,
            }, item),
        })
        new Api({endpoint: `account/${typePie}/details`}).post({
            body: {
                companyAccountIds: this.accountIdsForRequest,
                dateFrom: dateFrom,
                dateTill: dateTill,
                'description': item.description,
                'hova': isExpense,
                'total': item.dateTotals[0].total,
                'transTypeId': item.transTypeId,
            },
        })
            .then((data) => {
                data.hova = isExpense
                this.setState({
                    progressModalDetails: false,
                    dataPopUpDetails: Object.assign(data, item),
                }, () => {
                    console.log(this.state.dataPopUpDetails)
                })
            })
            .catch(() => this.setState({progressModalDetails: false}))
    }

    hideModalDetails = () => {
        this.setState({
            dataPopUpDetails: false,
        })
    }
    renderHeaderModalDetails = () => {
        const {dataPopUpDetails, dateFrom, dateTill} = this.state
        const total = getFormattedValueArray(dataPopUpDetails.transesTotal)
        const numberStyle = cs(dataPopUpDetails.hova,
            [styles.dataValue, {color: colors.green4}], {color: colors.red2})

        const isStartMonth = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('month').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('month').format('YYYY-MM-DD'),
                'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'month'))
        const isLastMonth = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .startOf('month')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .startOf('month')
                .format('YYYY-MM-DD'), 'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .endOf('month')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'month')
                .endOf('month')
                .format('YYYY-MM-DD'), 'month'))
        const isFromStartYear = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('year').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment().startOf('year').format('YYYY-MM-DD'),
                'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment().endOf('month').format('YYYY-MM-DD'),
                'month'))
        const isLastYear = (AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .startOf('year')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateFrom)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .startOf('year')
                .format('YYYY-MM-DD'), 'month') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .endOf('year')
                .format('YYYY-MM-DD'), 'year') && AppTimezone.moment(dateTill)
            .isSame(AppTimezone.moment()
                .subtract(1, 'year')
                .endOf('year')
                .format('YYYY-MM-DD'), 'month'))
        let stateTextMonth = ''
        if (isStartMonth) {
            stateTextMonth = 'מתחילת החודש'
        } else if (isLastMonth) {
            stateTextMonth = 'חודש קודם'
        } else if (isFromStartYear) {
            stateTextMonth = 'מתחילת השנה'
        } else if (isLastYear) {
            stateTextMonth = 'שנה שעברה'
        } else {
            stateTextMonth = LocaleConfig.locales.he.monthNames[parseFloat(
                    AppTimezone.moment(dateFrom).format('MM')) - 1] + ' ' +
                AppTimezone.moment(dateFrom).format('YYYY') +
                ' - ' + LocaleConfig.locales.he.monthNames[parseFloat(
                    AppTimezone.moment(dateTill).format('MM')) - 1] + ' ' +
                AppTimezone.moment(dateTill).format('YYYY')
        }

        return (
            <View style={__inlineStyles.sz13ilg}>
                <View style={__inlineStyles.s1m7o2f0}>
                    <Text style={{
                        textAlign: 'center',
                        color: '#022258',
                        fontSize: sp(18),
                        fontFamily: fonts.semiBold,
                    }}>
                        {stateTextMonth}
                    </Text>
                    <Text style={{
                        textAlign: 'center',
                        color: '#022258',
                        fontSize: sp(15),
                        fontFamily: fonts.regular,
                    }}>
                        תקופה
                    </Text>
                </View>
                <View style={__inlineStyles.s1m7o2f0}>
                    <Text style={{
                        textAlign: 'center',
                        color: '#022258',
                        fontSize: sp(18),
                        fontFamily: fonts.semiBold,
                    }}>
                        {dataPopUpDetails.prc}{'%'}
                    </Text>
                    <Text style={{
                        textAlign: 'center',
                        color: '#022258',
                        fontSize: sp(15),
                        fontFamily: fonts.regular,
                    }}>
                        אחוז מהמשיכות
                    </Text>
                </View>
                <View style={__inlineStyles.s1m7o2f0}>
                    <Text numberOfLines={1}
                          style={__inlineStyles.s1rzkol5}
                          ellipsizeMode="tail">
                        <Text style={[
                            numberStyle,
                            {
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                            }]}>{total[0]}</Text>
                        <Text style={[
                            styles.fractionalPart,
                            {fontSize: sp(18)}]}>.{total[1]}</Text>
                    </Text>
                    <Text style={{
                        textAlign: 'center',
                        color: '#022258',
                        fontSize: sp(15),
                        fontFamily: fonts.regular,
                    }}>
                        {'סה"כ '}{dataPopUpDetails && dataPopUpDetails.transes
                        ? dataPopUpDetails.transes.length
                        : ''}{' תנועות'}
                    </Text>
                </View>

            </View>
        )
    }
    renderItemSeparatorModalDetails = () => <View style={__inlineStyles.s327243}/>
    renderItemModalDetails = ({item, index}) => {
        const {dataPopUpDetails, typePie, categoriesArr} = this.state
        const {searchkey} = this.props

        const total = getFormattedValueArray(item.total)
        const numberStyle = cs((
            (item.transId === '00000000-0000-0000-0000-000000000000' &&
                item.total < 0)
                ? !dataPopUpDetails.hova
                : dataPopUpDetails.hova
        ), [styles.dataValue, {color: colors.green4}], {color: colors.red2})

        let transTypeName
        let iconName
        if (typePie === 'PAYMENT_DESC') {
            const isExist = categoriesArr.find(
                (cat) => cat.transTypeId === item.transTypeId)
            transTypeName = isExist ? isExist.transTypeName : ''
            iconName = isExist ? getTransCategoryIcon(isExist.iconType) : null
        } else {
            transTypeName = searchkey && searchkey.length > 0 &&
            searchkey.find((it) => it.paymentDescription === item.paymentDesc)
                ? searchkey.find(
                    (it) => it.paymentDescription === item.paymentDesc).name
                : ''
            iconName = item.paymentDesc
                ? getBankTransIcon(item.paymentDesc)
                : getBankTransIcon(null)
        }

        return (
            <View style={__inlineStyles.s166kvp5}>
                <View style={__inlineStyles.s12lz527}>
                    <View>
                        <CustomIcon
                            name={iconName}
                            size={20}
                            color={'#022258'}
                        />
                    </View>
                    <View>
                        <Text style={{
                            textAlign: 'center',
                            color: '#022258',
                            fontSize: sp(12.5),
                            fontFamily: fonts.regular,
                        }}>
                            {transTypeName}
                        </Text>
                    </View>
                </View>
                <View style={__inlineStyles.sx4tdiy}>

                    <View style={__inlineStyles.sfjgo99}>
                        <View>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                style={{
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.semiBold,
                                }}>
                                {item.transName}
                            </Text>
                        </View>
                        <View>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                style={{
                                    color: '#022258',
                                    fontSize: sp(15),
                                    fontFamily: fonts.regular,
                                }}>
                                {item.generalName}
                            </Text>
                        </View>
                        <View>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(15),
                                fontFamily: fonts.light,
                            }}>
                                {AppTimezone.moment(item.transDate)
                                    .format('DD/MM/YY')}
                            </Text>
                        </View>
                    </View>
                    <View style={__inlineStyles.s1jxa0oq}>
                        <Text numberOfLines={1} ellipsizeMode="tail">
                            <Text
                                style={[
                                    numberStyle,
                                    {
                                        fontSize: sp(17),
                                        fontFamily: fonts.semiBold,
                                    }]}>{total[0]}</Text>
                            <Text style={[
                                styles.fractionalPart,
                                {fontSize: sp(17)}]}>.{total[1]}</Text>
                        </Text>
                    </View>
                </View>
            </View>
        )
    }

    linkToUpload = (action) => () => {
        goTo(this.props.navigation, 'UPLOADING_DOCUMENTS', {
            objParamas: {
                action: action,
                companyId: this.props.currentCompanyId,
            },
        })
    }

    createThrottledScrollListener = () => (e) => {
        const now = Date.now()
        if (now - this._lastScrollToggleTs < 120) return
        this._lastScrollToggleTs = now
        const windowHeight = Dimensions.get('window').height
        const height = e.nativeEvent.contentSize.height
        const offset = e.nativeEvent.contentOffset.y
        const atEnd = windowHeight + offset >= height + 50
        const next = atEnd ? 'auto' : 'none'
        if (this.state.pointerEvents !== next) {
            this.setState({pointerEvents: next})
        }
    }

    render() {
        const {
            t,
            isRtl,
            accountGroups,
            accounts,
            currentCompanyId,
            navigation,
            user,
            openedBottomSheet,
        } = this.props
        // StatusBar.setBarStyle(
        //     (IS_IOS || openedBottomSheet) ? 'dark-content' : 'light-content',
        //     true)
        const ocrPilot2 = this.props.globalParams.ocrPilot !== undefined && this.props.globalParams.ocrPilot === 2;
        const {
            selectedAccountIds,
            selectedGroup,
            accountsModalIsOpen,
            dateTillTimestamp,
            headerMaxHeight,
            alertDetailsIsOpen,
            scrollAnim,
            aggregateDataType,
            typePieChooseExpense,
            currentOpenItemIndex,
            typePie,
            financialData,
            bankTrans,
            enabledScroll,
            cashFlowAggregatedData,
            pointerEvents,
            calendarModalIsOpen,
            stateTextMonth,
            dateFrom,
            dateTill,
            loanModalIsOpen,
            loans,
            deleteLoanModal,
            showLoanRowModal,
            loanRow,
            deposit,
            deleteDepositModal,
            showDepositRowModal,
            depositRow,
            depositModalIsOpen,
            accountBalanceChartData,
            inProgress,
            refreshing,
            fadeAnim,
            openPopupAfterUpgrade,
            fadeAnimUpgrade,
            updateTokenModalIsOpen,
            currentToken,
            newTokenStatus,
            lockedModalIsOpen,
            fadeAnimBiziboxTrialExpired,
            showLastRowPopup,
            showtrialBlocked,
            fadeAnimApproveDowngrade,
            progressPies,
            dataPopUpDetails,
            progressModalDetails,
            statusNotValid,
        } = this.state
        const cashFlowAggregatedDataAll = cashFlowAggregatedData
            ? cashFlowAggregatedData.find(d => d.accountUuid === null)
            : null
        // const deviceWidth = Dimensions.get('window').width
        // const navbarTranslate = scrollAnim.interpolate({
        //   inputRange: [0, NAVBAR_HEIGHT - STATUS_BAR_HEIGHT],
        //   outputRange: [0, -(NAVBAR_HEIGHT - STATUS_BAR_HEIGHT)],
        //   extrapolate: 'clamp',
        // })
        // const navbarOpacity = scrollAnim.interpolate({
        //   inputRange: [0, NAVBAR_HEIGHT - STATUS_BAR_HEIGHT],
        //   outputRange: [1, 0],
        //   extrapolate: 'clamp',
        // })
        // const headerTranslate = scrollAnim.interpolate({
        //   inputRange: [0, 1, 130],
        //   outputRange: [0, 0, 130],
        //   extrapolate: 'clamp',
        // })
        const currencySign = selectedGroup
            ? getCurrencyChar(selectedGroup)
            : (this.selectedAccounts.length ? getCurrencyChar(
                this.selectedAccounts[0].currency) : '')

        let accChoose = accounts.find((element) => element.companyAccountId ===
            this.accountIdsForRequest[0])
        if (!accChoose) {
            accChoose = accounts[0]
        }
        const balanceLastUpdatedDateClose = (selectedAccountIds.length === 1 &&
            accChoose &&
            AppTimezone.moment().diff(accChoose.balanceLastUpdatedDate, 'days') <=
            7)
        const balanceLastUpdatedDateFar = selectedAccountIds.length === 1 &&
            accChoose &&
            AppTimezone.moment().diff(accChoose.balanceLastUpdatedDate, 'days') >
            7

        const alertState = this.headerAlertState
        const selectedAccounts = this.selectedAccounts
        const selectedDeviantAccounts = this.selectedDeviantAccounts
        const selectedHarigaDatetAccounts = this.selectedHarigaDatetAccounts
        const hasHeaderAlert = this.hasHeaderAlert
        const selectedNotUpdatedAccounts = this.selectedNotUpdatedAccounts;
        const xAccountsExceeded = this.xAccountsExceeded;


        return (
          <Fragment>
            <AlertsTrial
              navigation={navigation}
              refresh={this._onRefresh}
              relative
              updateToken={this.props.globalParams.updateToken}
            />
            {/*{(refreshing) && (<Loader overlay containerStyle={{ backgroundColor: colors.white }} />)}*/}

            <View
              style={[
                styles.fill,
                {
                  zIndex: 1,
                  flex: 1,
                  backgroundColor: 'white',
                },
              ]}
            >
              <Animated.ScrollView
                automaticallyAdjustContentInsets={false}
                refreshControl={
                  <RefreshControl
                    refreshing={this.state.refreshing}
                    onRefresh={this._onRefresh}
                  />
                }
                extraData={this.state.refreshing}
                nestedScrollEnabled
                scrollEnabled={enabledScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                style={[styles.contentContainer, {}]}
                contentContainerStyle={[
                  styles.tableWrapper,
                  {
                    marginTop: headerMaxHeight,
                    paddingBottom: headerMaxHeight,
                    flexGrow: 1,
                  },
                ]}
                onScroll={Animated.event(
                  [
                    {
                      nativeEvent: {
                        contentOffset: { y: this.state.scrollAnim },
                      },
                    },
                  ],
                  {
                    useNativeDriver: true,
                    listener:
                      this._throttledScrollListener ||
                      (this._throttledScrollListener =
                        this.createThrottledScrollListener()),
                  },
                )}
              >
                {refreshing && (
                  <View style={__inlineStyles.s1dzu8ds}>
                    <ActivityIndicator color="#999999" />
                  </View>
                )}
                <View
                  style={[
                    {
                      opacity: 1,
                      width: '100%',
                      zIndex: 9,
                      overflow: 'visible',
                      shadowColor: '#f2f2f2',
                      shadowOpacity: 1,
                      shadowOffset: {
                        width: 0,
                        height: 3,
                      },
                      elevation: 3,
                      backgroundColor: 'white',
                    },
                  ]}
                >
                  <View
                    style={{
                      height: 79.5,
                      flexDirection: 'column',
                      justifyContent: 'center',
                      // alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    {cashFlowAggregatedData && selectedAccounts && (
                      <Fragment>
                        <AccountAlertOverview
                          navigation={this.props.navigation}
                          currentCompanyId={currentCompanyId}
                          hasHeaderAlert={hasHeaderAlert}
                          setStatusToken={this.setStatusToken}
                          accounts={accounts}
                          t={t}
                          isRtl={isRtl}
                          cashFlowAggregatedData={cashFlowAggregatedData}
                          selectedHarigaDatetAccounts={
                            selectedHarigaDatetAccounts
                          }
                          selectedAccounts={selectedAccounts}
                          selectedDeviantAccounts={selectedDeviantAccounts}
                          onSelectAccount={this.linkToPageCASHFLOWAlerts}
                          onToggleAlertDetails={this.handleToggleAlertDetails}
                          selectedNotUpdatedAccounts={
                            selectedNotUpdatedAccounts
                          }
                          {...alertState}
                        />
                      </Fragment>
                    )}
                    {(!cashFlowAggregatedData || !selectedAccounts) && (
                      <Fragment>
                        <ActivityIndicator color="#999999" />
                      </Fragment>
                    )}

                    {alertDetailsIsOpen && IS_IOS && (
                      <AccountAlertDetails
                        alertState={alertState}
                        isRtl={isRtl}
                        top={100}
                        accounts={
                          xAccountsExceeded
                            ? selectedDeviantAccounts
                            : cashFlowAggregatedData && accounts
                            ? accounts.filter(acc =>
                                cashFlowAggregatedData
                                  .filter(
                                    a =>
                                      a.accountUuid !== null &&
                                      a.harigaDate !== null,
                                  )
                                  .map(b => b.accountUuid)
                                  .includes(acc.companyAccountId),
                              )
                            : []
                        }
                        onSelectAccount={this.linkToPageCASHFLOW}
                        onClose={this.handleToggleAlertDetails}
                      />
                    )}
                  </View>
                  <View style={__inlineStyles.suu2ww0}>
                    <View style={__inlineStyles.s157jx60} />
                  </View>
                  {this.props.companyUi.isLight && (
                    <View
                      style={{
                        flexDirection: 'row-reverse',
                        // justifyContent: 'space-between',
                        alignItems: 'center',
                        alignContent: 'center',
                        marginHorizontal: 18,
                      }}
                    >
                      <View style={__inlineStyles.s1hnenlz}>
                        {newTokenStatus &&
                          selectedAccounts.length > 0 &&
                          selectedNotUpdatedAccounts.length !== 0 &&
                          (this.state.statusToken ===
                            BANK_TOKEN_STATUS.AGREEMENT_REQUIRED ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.INVALID_PASSWORD ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.PASSWORD_EXPIRED ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.BLOCKED) && (
                            <Image
                              style={[
                                styles.imgIcon,
                                {
                                  width: 42.5,
                                  height: 42.5,
                                },
                              ]}
                              source={require('../../../assets/passIconRed.png')}
                            />
                          )}
                        {((selectedAccounts.length > 0 &&
                          selectedNotUpdatedAccounts.length === 0) ||
                          !(
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.AGREEMENT_REQUIRED ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.INVALID_PASSWORD ||
                            this.state.statusToken ===
                              BANK_TOKEN_STATUS.PASSWORD_EXPIRED ||
                            this.state.statusToken === BANK_TOKEN_STATUS.BLOCKED
                          )) && (
                          <Image
                            style={[
                              styles.imgIcon,
                              {
                                width: 42.5,
                                height: 42.5,
                              },
                            ]}
                            source={require('../../../assets/passIcon.png')}
                          />
                        )}
                        <Text
                          style={{
                            color: '#022258',
                            fontFamily: fonts.regular,
                            fontSize: sp(19),
                            textAlign: 'right',
                          }}
                        >
                          סיסמאות
                        </Text>
                      </View>

                      <View
                        style={{
                          marginLeft: 'auto',
                          flex:
                            newTokenStatus &&
                            selectedAccounts.length > 0 &&
                            selectedNotUpdatedAccounts.length !== 0 &&
                            (this.state.statusToken ===
                              BANK_TOKEN_STATUS.AGREEMENT_REQUIRED ||
                              this.state.statusToken ===
                                BANK_TOKEN_STATUS.INVALID_PASSWORD_AND_ACCESS)
                              ? 70
                              : 50,
                        }}
                      >
                        {(selectedAccounts.length === 0 ||
                          (!newTokenStatus &&
                            selectedNotUpdatedAccounts.length > 0)) && (
                          <Fragment>
                            <ActivityIndicator color="#999999" />
                          </Fragment>
                        )}
                        {selectedAccounts.length > 0 &&
                          selectedNotUpdatedAccounts.length === 0 && (
                            <Text
                              style={{
                                color: '#229f88',
                                fontFamily: fonts.bold,
                                fontSize: sp(18),
                                textAlign: 'left',
                              }}
                            >
                              הסיסמאות תקינות
                            </Text>
                          )}
                        {newTokenStatus &&
                          selectedAccounts.length > 0 &&
                          selectedNotUpdatedAccounts.length !== 0 && (
                            <Fragment>
                              {this.isLightNotUpdatedAccounts}
                            </Fragment>
                          )}
                      </View>
                    </View>
                  )}
                  {!this.props.companyUi.isLight && (
                    <View style={__inlineStyles.s9vo9jh}>
                      {inProgress && <ActivityIndicator color="#999999" />}
                      {!inProgress &&
                        cashFlowAggregatedDataAll &&
                        (cashFlowAggregatedDataAll.hovaNigrarot === null ||
                          cashFlowAggregatedDataAll.hovaNigrarot === 0) &&
                        (cashFlowAggregatedDataAll.zhutNigrarot === null ||
                          cashFlowAggregatedDataAll.zhutNigrarot === 0) &&
                        (selectedAccountIds.length !== 1 ||
                          balanceLastUpdatedDateClose) && (
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16.5),
                              textAlign: 'center',
                            }}
                          >
                            לא קיימות תנועות שטרם נפרעו/ לא הותאמו
                          </Text>
                        )}
                      {!balanceLastUpdatedDateFar &&
                        !inProgress &&
                        cashFlowAggregatedDataAll &&
                        ((cashFlowAggregatedDataAll.hovaNigrarot !== null &&
                          cashFlowAggregatedDataAll.hovaNigrarot > 0) ||
                          (cashFlowAggregatedDataAll.zhutNigrarot !== null &&
                            cashFlowAggregatedDataAll.zhutNigrarot > 0)) && (
                          <View style={__inlineStyles.s8cq387}>
                            <View style={__inlineStyles.s1q33h7o}>
                              <Text
                                style={{
                                  color: '#0f3860',
                                  fontFamily: fonts.regular,
                                  fontSize: sp(16.5),
                                  textAlign: 'center',
                                  paddingLeft: 5,
                                }}
                              >
                                {'טרם נפרעו/ לא הותאמו'}
                              </Text>
                              <Text numberOfLines={1} ellipsizeMode="tail">
                                <Text
                                  style={[
                                    {
                                      fontSize: sp(16.5),
                                      color: colors.green4,
                                    },
                                    commonStyles.regularFont,
                                  ]}
                                >
                                  {'₪'}
                                  {
                                    getFormattedValueArray(
                                      cashFlowAggregatedDataAll.zhutNigrarot,
                                    )[0]
                                  }
                                </Text>
                              </Text>
                              <Text
                                style={{
                                  color: '#0f3860',
                                  fontFamily: fonts.regular,
                                  fontSize: sp(16.5),
                                  textAlign: 'center',
                                  paddingHorizontal: 2,
                                }}
                              >
                                {'+'}
                              </Text>
                              <Text numberOfLines={1} ellipsizeMode="tail">
                                <Text
                                  style={[
                                    {
                                      fontSize: sp(16.5),
                                      color: colors.red2,
                                    },
                                    commonStyles.regularFont,
                                  ]}
                                >
                                  {'₪'}
                                  {
                                    getFormattedValueArray(
                                      cashFlowAggregatedDataAll.hovaNigrarot *
                                        -1,
                                    )[0]
                                  }
                                </Text>
                              </Text>
                            </View>
                            <View>
                              {(selectedAccountIds.length !== 1 ||
                                balanceLastUpdatedDateClose) && (
                                <TouchableOpacity onPress={this.goToMatch}>
                                  <View style={__inlineStyles.s1bf7oi1}>
                                    <Text style={styles.link}>להתאמה</Text>
                                    <Icon
                                      iconStyle={{
                                        alignSelf: 'center',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        alignContent: 'center',
                                        width: 13,
                                        marginTop: 3,
                                      }}
                                      name="chevron-small-left"
                                      type="entypo"
                                      size={18}
                                      color={'#007ebf'}
                                    />
                                  </View>
                                </TouchableOpacity>
                              )}
                              {balanceLastUpdatedDateFar && (
                                <View style={__inlineStyles.s1bf7oi1}>
                                  <Text
                                    style={{
                                      fontSize: sp(13),
                                      fontFamily: fonts.regular,
                                      color: '#0f3860',
                                      textAlign: 'center',
                                    }}
                                  >
                                    קיימות תנועות שטרם נפרעו/לא תואמו, עדכנו את
                                    החשבון על מנת לבצע התאמה
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        )}
                      {!inProgress && balanceLastUpdatedDateFar && (
                        <View style={__inlineStyles.s8cq387}>
                          <View>
                            <View style={__inlineStyles.s1bf7oi1}>
                              <Text
                                style={{
                                  fontSize: sp(13),
                                  fontFamily: fonts.regular,
                                  color: '#0f3860',
                                  textAlign: 'center',
                                }}
                              >
                                קיימות תנועות שטרם נפרעו/לא תואמו, עדכנו את
                                החשבון על מנת לבצע התאמה
                              </Text>
                            </View>
                          </View>
                        </View>
                      )}
                    </View>
                  )}
                </View>

                {ocrPilot2 && (
                  <Fragment>
                    <View
                      style={{
                        flexDirection: 'row-reverse',
                        justifyContent: 'space-around',
                        alignContent: 'center',
                        alignItems: 'center',
                        height: 90,
                        shadowColor: '#f2f2f2',
                        shadowOpacity: 1,
                        shadowOffset: {
                          width: 0,
                          height: 3,
                        },
                        elevation: 3,
                        backgroundColor: 'white',
                        paddingHorizontal: 35,
                      }}
                    >
                      <TouchableOpacity
                        style={__inlineStyles.sb5q3nn}
                        onPress={this.linkToUpload(
                          'openCameraAndCameraRollTrue',
                        )}
                      >
                        <View style={__inlineStyles.s1mmxmsw}>
                          <CustomIcon
                            style={__inlineStyles.ske9nxx}
                            name={'expense-press'}
                            size={26}
                            color={'#ffffff'}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={__inlineStyles.sb5q3nn}
                        onPress={this.linkToUpload(
                          'openCameraAndCameraRollFalse',
                        )}
                      >
                        <View style={__inlineStyles.s1bz2cym}>
                          <CustomIcon
                            style={__inlineStyles.ske9nxx}
                            name={'income-press'}
                            size={26}
                            color={'#ffffff'}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={__inlineStyles.sb5q3nn}
                        onPress={this.linkToUpload('getFolders')}
                      >
                        <View style={__inlineStyles.s1qvg4sa}>
                          <CustomIcon
                            name={'other-press'}
                            size={26}
                            color={'#ffffff'}
                          />
                        </View>
                      </TouchableOpacity>
                    </View>
                  </Fragment>
                )}

                <View style={__inlineStyles.srhc551}>
                  <View style={__inlineStyles.scp3n5j}>
                    <Text
                      style={{
                        color: '#0f3860',
                        fontFamily: fonts.semiBold,
                        fontSize: sp(26),
                        textAlign: 'center',
                        lineHeight: 28.5,
                      }}
                    >
                      {'ריכוז יתרות'}
                    </Text>
                    {this.accountsBalanceTotal !== 'false' && (
                      <Text
                        style={{
                          color:
                            this.accountsBalanceTotal > 0
                              ? '#229f88'
                              : '#ef3636',
                          fontFamily: fonts.regular,
                          fontSize: sp(27),
                          textAlign: 'center',
                          lineHeight: 26,
                        }}
                      >{`${currencySign} ${this.accountsBalance}`}</Text>
                    )}
                  </View>
                  <View style={__inlineStyles.s1xdcful}>
                    <UncontrolledChartSlider
                      colorsReverse
                      isLight={this.props.companyUi.isLight}
                      translateX={this.headerChartX.x}
                      data={accountBalanceChartData}
                      accountsCreditLimit={this.accountsCreditLimit}
                      dateTillTimestamp={
                        this.props.companyUi.isLight
                          ? AppTimezone.moment().valueOf()
                          : dateTillTimestamp
                      }
                    />
                  </View>
                  <View style={__inlineStyles.s1fbjs2v}>
                    <TouchableOpacity
                      style={__inlineStyles.sq8nv0f}
                      onPress={this.linkToPage(BANK_ACCOUNTS)}
                    >
                      <Text style={styles.link}>{'למסך חשבונות בנק'}</Text>
                    </TouchableOpacity>
                    {!this.props.companyUi.isLight && (
                      <TouchableOpacity
                        style={__inlineStyles.sq8nv0f}
                        onPress={this.linkToPage(CASH_FLOW)}
                      >
                        <Text style={styles.link}>{'למסך תזרים יומי'}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                <View style={__inlineStyles.sbyc9t}>
                  <View
                    style={{
                      backgroundColor: 'white',
                      shadowColor: '#f2f2f2',
                      shadowOpacity: 1,
                      shadowOffset: {
                        width: 0,
                        height: -4,
                      },
                      elevation: 4,
                      height: 4,
                      width: '100%',
                    }}
                  />
                </View>
                <View style={__inlineStyles.ssyez4e}>
                  <Text
                    style={{
                      color: '#0f3860',
                      fontFamily: fonts.semiBold,
                      fontSize: sp(26),
                      textAlign: 'center',
                      lineHeight: 28.5,
                    }}
                  >
                    {'הפקדות ומשיכות'}
                  </Text>
                  <TouchableOpacity onPress={this.setDatesCalendarOpen}>
                    <View style={__inlineStyles.s1bf7oi1}>
                      <Text style={styles.link}>{stateTextMonth}</Text>
                      <Icon
                        iconStyle={{
                          alignSelf: 'center',
                          justifyContent: 'center',
                          alignItems: 'center',
                          alignContent: 'center',
                          width: 13,
                          marginTop: 3,
                        }}
                        name="chevron-small-left"
                        type="entypo"
                        size={18}
                        color={'#007ebf'}
                      />
                    </View>
                  </TouchableOpacity>
                  <Animated.ScrollView
                    ref={scrollView => (this.scrollView = scrollView)}
                    showsHorizontalScrollIndicator={false}
                    horizontal
                    scrollEventThrottle={16}
                    onScrollEndDrag={() => {
                      // if (this.scrollView && this.scrollView._component) {
                      //   if (e.nativeEvent.contentOffset.x < 110) {
                      //     this.scrollView._component.scrollToEnd({ animated: true })
                      //   } else {
                      //     this.scrollView._component.scrollTo({ animated: true, x: 0 })
                      //   }
                      // }
                    }}
                    onScroll={e => {
                      this.setState({
                        currentOpenItemIndex: null,
                        typePieChooseExpense:
                          e.nativeEvent.contentOffset.x > 110,
                      });
                    }}
                    contentContainerStyle={{
                      flexDirection: !isRtl ? 'row-reverse' : 'row',
                      alignSelf: 'center',
                      zIndex: 996,
                      alignItems: 'center',
                      alignContent: 'center',
                      justifyContent: 'center',
                      width: 600,
                    }}
                  >
                    <View style={__inlineStyles.s12lg86v}>
                      {aggregateDataType && aggregateDataType.incomes && (
                        <PieChart
                          currentOpenItemIndex={
                            !typePieChooseExpense ? currentOpenItemIndex : null
                          }
                          press={this.pressItemPie}
                          title={{
                            label: 'הפקדות',
                            value:
                              aggregateDataType.incomes.filter(it => it.pressed)
                                .length > 0
                                ? aggregateDataType.incomes.filter(
                                    it => it.pressed,
                                  ).length === aggregateDataType.incomes.length
                                  ? aggregateDataType.totalIncomes
                                  : aggregateDataType.incomes
                                      .filter(it => it.pressed)
                                      .reduce(
                                        (sum, item) =>
                                          sum + item.dateTotals[0].total,
                                        0,
                                      )
                                : null,
                            income: true,
                          }}
                          keys={
                            aggregateDataType.incomes.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.incomes
                                  .filter(it => it.pressed)
                                  .map((item, index) => {
                                    return {
                                      val: item.description,
                                      idx: index,
                                      prc: item.prc,
                                    };
                                  })
                              : [
                                  {
                                    val: '-',
                                    idx: 0,
                                    prc: 0,
                                  },
                                ]
                          }
                          colors={[
                            '#02622f',
                            '#11713e',
                            '#46a673',
                            '#58b885',
                            '#68c895',
                            '#85e5b2',
                          ]}
                          prc={
                            aggregateDataType.incomes.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.incomes
                                  .filter(it => it.pressed)
                                  .map(item => item.prc)
                              : [0]
                          }
                          values={
                            aggregateDataType.incomes.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.incomes
                                  .filter(it => it.pressed)
                                  .map(item => item.dateTotals[0].total)
                              : [100]
                          }
                        />
                      )}
                    </View>
                    <View style={__inlineStyles.s14x1eqm}>
                      {aggregateDataType && aggregateDataType.expenses && (
                        <PieChart
                          currentOpenItemIndex={
                            typePieChooseExpense ? currentOpenItemIndex : null
                          }
                          press={this.pressItemPie}
                          title={{
                            label: 'משיכות',
                            value:
                              aggregateDataType.expenses.filter(
                                it => it.pressed,
                              ).length > 0
                                ? aggregateDataType.expenses.filter(
                                    it => it.pressed,
                                  ).length === aggregateDataType.expenses.length
                                  ? aggregateDataType.totalExpenses
                                  : aggregateDataType.expenses
                                      .filter(it => it.pressed)
                                      .reduce(
                                        (sum, item) =>
                                          sum + item.dateTotals[0].total,
                                        0,
                                      )
                                : null,
                            income: false,
                          }}
                          keys={
                            aggregateDataType.expenses.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.expenses
                                  .filter(it => it.pressed)
                                  .map((item, index) => {
                                    return {
                                      val: item.description,
                                      idx: index,
                                      prc: item.prc,
                                    };
                                  })
                              : [
                                  {
                                    val: '-',
                                    idx: 0,
                                    prc: 0,
                                  },
                                ]
                          }
                          colors={[
                            '#d70000',
                            '#ee0000',
                            '#fb4f56',
                            '#fa696e',
                            '#f88387',
                            '#ffaaac',
                          ]}
                          prc={
                            aggregateDataType.expenses.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.expenses
                                  .filter(it => it.pressed)
                                  .map(item => item.prc)
                              : [0]
                          }
                          values={
                            aggregateDataType.expenses.filter(it => it.pressed)
                              .length > 0
                              ? aggregateDataType.expenses
                                  .filter(it => it.pressed)
                                  .map(item => item.dateTotals[0].total)
                              : [100]
                          }
                        />
                      )}
                    </View>
                  </Animated.ScrollView>
                  <View style={__inlineStyles.s1pl42it}>
                    <View style={__inlineStyles.s1dzu8ds}>
                      <TouchableOpacity onPress={this.setCheckTitleMarks(true)}>
                        <View
                          style={{
                            backgroundColor:
                              this.state.typePie === 'PAYMENT_DESC'
                                ? '#08d3b8'
                                : '#ffffff',
                            height: 33,
                            flex: 1,
                            width: '100%',
                            borderTopRightRadius: 12,
                            borderBottomRightRadius: 12,
                          }}
                        >
                          <Text
                            style={[
                              {
                                fontFamily:
                                  this.state.typePie !== 'PAYMENT_DESC'
                                    ? fonts.regular
                                    : fonts.semiBold,
                                textAlign: 'center',
                                width: '100%',
                                color:
                                  this.state.typePie !== 'PAYMENT_DESC'
                                    ? '#022258'
                                    : '#ffffff',
                                fontSize: sp(24),
                              },
                            ]}
                          >
                            {'לפי סוג תשלום'}
                          </Text>
                        </View>
                        {/* <CheckTitleMarks text={'לפי סוג תשלום'} value={paymentDescWidth} delay={DELAY} /> */}
                      </TouchableOpacity>
                    </View>
                    <View style={__inlineStyles.s1dzu8ds}>
                      <TouchableOpacity
                        onPress={this.setCheckTitleMarks(false)}
                      >
                        <View
                          style={{
                            backgroundColor:
                              this.state.typePie === 'TRANS_TYPE'
                                ? '#08d3b8'
                                : '#ffffff',
                            height: 33,
                            flex: 1,
                            width: '100%',
                            borderTopLeftRadius: 12,
                            borderBottomLeftRadius: 12,
                          }}
                        >
                          <Text
                            style={[
                              {
                                fontFamily:
                                  this.state.typePie !== 'TRANS_TYPE'
                                    ? fonts.regular
                                    : fonts.semiBold,
                                textAlign: 'center',
                                width: '100%',
                                color:
                                  this.state.typePie !== 'TRANS_TYPE'
                                    ? '#022258'
                                    : '#ffffff',
                                fontSize: sp(24),
                              },
                            ]}
                          >
                            {'לפי קטגוריות'}
                          </Text>
                        </View>
                        {/* <CheckTitleMarks text={'לפי קטגוריות'} value={transTypeWidth} delay={DELAY} scaleX /> */}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {aggregateDataType &&
                    typePieChooseExpense &&
                    aggregateDataType.expenses &&
                    aggregateDataType.expenses.map((item, index) => {
                      return (
                        <AggregateDataTypeRow
                          translates={typePie === 'PAYMENT_DESC'}
                          expenses
                          isRtl={isRtl}
                          item={item}
                          t={t}
                          markRow={this.markRow(item, index, true)}
                          key={index.toString()}
                          openPopUp={this.openPopUp(item, index, true)}
                          companyId={currentCompanyId}
                          isOpen={index === currentOpenItemIndex}
                          accounts={accounts}
                          onItemToggle={this.handleItemToggle(index)}
                        />
                      );
                    })}

                  {!progressPies &&
                    aggregateDataType &&
                    typePieChooseExpense &&
                    aggregateDataType.expenses &&
                    aggregateDataType.expenses.length === 0 && (
                      <View style={styles.errorWrapper}>
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                        <Text
                          style={[styles.errorText, { color: colors.blue32 }]}
                        >
                          {'לא נמצאו נתוני הוצאות'}
                        </Text>
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                      </View>
                    )}

                  {progressPies &&
                    aggregateDataType &&
                    typePieChooseExpense && (
                      <Fragment>
                        <ActivityIndicator color="#999999" />
                      </Fragment>
                    )}

                  {aggregateDataType &&
                    !typePieChooseExpense &&
                    aggregateDataType.incomes &&
                    aggregateDataType.incomes.map((item, index) => {
                      return (
                        <AggregateDataTypeRow
                          translates={typePie === 'PAYMENT_DESC'}
                          expenses={false}
                          isRtl={isRtl}
                          item={item}
                          t={t}
                          openPopUp={this.openPopUp(item, index, false)}
                          markRow={this.markRow(item, index, false)}
                          key={index.toString()}
                          companyId={currentCompanyId}
                          isOpen={index === currentOpenItemIndex}
                          accounts={accounts}
                          onItemToggle={this.handleItemToggle(index)}
                        />
                      );
                    })}

                  {!progressPies &&
                    aggregateDataType &&
                    !typePieChooseExpense &&
                    aggregateDataType.incomes &&
                    aggregateDataType.incomes.length === 0 && (
                      <View style={styles.errorWrapper}>
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                        <Text
                          style={[styles.errorText, { color: colors.blue32 }]}
                        >
                          {'לא נמצאו נתוני הכנסות'}
                        </Text>
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                      </View>
                    )}

                  {progressPies &&
                    aggregateDataType &&
                    !typePieChooseExpense && (
                      <Fragment>
                        <ActivityIndicator color="#999999" />
                      </Fragment>
                    )}
                </View>
                <View style={__inlineStyles.sbyc9t}>
                  <View
                    style={{
                      backgroundColor: 'white',
                      shadowColor: '#f2f2f2',
                      shadowOpacity: 1,
                      shadowOffset: {
                        width: 0,
                        height: -4,
                      },
                      elevation: 4,
                      height: 4,
                      width: '100%',
                    }}
                  />
                </View>
                <View style={__inlineStyles.s17wszpo}>
                  <Text
                    style={{
                      paddingVertical: 10,
                      color: '#0f3860',
                      fontFamily: fonts.semiBold,
                      fontSize: sp(26),
                      textAlign: 'center',
                      lineHeight: 28.5,
                    }}
                  >
                    {'נתונים פיננסיים'}
                  </Text>

                  <View style={__inlineStyles.shfcpil}>
                    <TouchableHighlight
                      onPress={this.navigationInChecks}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopLeftRadius: 10,
                          borderBottomLeftRadius: 10,
                        },
                        cs(
                          this.props.companyUi.isLight ||
                            financialData.inChecks !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopLeftRadius: 10,
                            borderBottomLeftRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.inChecks !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed && financialData.inChecks !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s6rwxv6}
                          source={require('../../../assets/inChecks.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          {this.props.companyUi.isLight && (
                            <Image
                              style={[
                                styles.imgIcon,
                                {
                                  width: 58 / 2,
                                  height: 55 / 2,
                                  marginRight: 10,
                                  opacity: 0.7,
                                },
                              ]}
                              source={require('../../../assets/diamond.png')}
                            />
                          )}
                          <Text
                            style={{
                              color: this.props.companyUi.isLight
                                ? '#aeaeae'
                                : '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            צ׳קים לפירעון
                          </Text>
                          {!this.props.companyUi.isLight && (
                            <Text
                              style={{
                                color:
                                  financialData.inChecks !== 0
                                    ? '#1d8a50'
                                    : '#0f3860',
                                fontFamily: fonts.semiBold,
                                fontSize: sp(20),
                              }}
                            >
                              {financialData.inChecks !== 0
                                ? getFormattedValueArray(
                                    Math.round(financialData.inChecks),
                                  )[0]
                                : '-'}
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableHighlight>
                    <View style={__inlineStyles.s1c38cp3} />
                    <TouchableHighlight
                      onPress={this.navigationOutChecks}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopRightRadius: 10,
                          borderBottomRightRadius: 10,
                        },
                        cs(
                          this.props.companyUi.isLight ||
                            financialData.outChecks !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed1,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed1: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed1: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.outChecks !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed1 &&
                              financialData.outChecks !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.ski7zat}
                          source={require('../../../assets/outChecks.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          {this.props.companyUi.isLight && (
                            <Image
                              style={[
                                styles.imgIcon,
                                {
                                  width: 58 / 2,
                                  height: 55 / 2,
                                  marginRight: 10,
                                  opacity: 0.7,
                                },
                              ]}
                              source={require('../../../assets/diamond.png')}
                            />
                          )}
                          <Text
                            style={{
                              color: this.props.companyUi.isLight
                                ? '#aeaeae'
                                : '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            צ׳קים לתשלום
                          </Text>
                          {!this.props.companyUi.isLight && (
                            <Text
                              style={{
                                color:
                                  financialData.outChecks !== 0
                                    ? '#ef3636'
                                    : '#0f3860',
                                fontFamily: fonts.semiBold,
                                fontSize: sp(20),
                              }}
                            >
                              {financialData.outChecks !== 0
                                ? getFormattedValueArray(
                                    Math.round(financialData.outChecks),
                                  )[0]
                                : '-'}
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableHighlight>
                  </View>

                  <View style={__inlineStyles.shfcpil}>
                    <TouchableHighlight
                      onPress={this.navigationMishmeretBabank}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopLeftRadius: 10,
                          borderBottomLeftRadius: 10,
                        },
                        cs(
                          financialData.mishmeretBabank !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed2,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed2: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed2: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopLeftRadius: 10,
                            borderBottomLeftRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.mishmeretBabank !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed2 &&
                              financialData.mishmeretBabank !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s1p2n41n}
                          source={require('../../../assets/mishmeretBabank.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            צ׳קים למשמרת
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.mishmeretBabank !== 0
                                  ? '#1d8a50'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.mishmeretBabank !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.mishmeretBabank),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                    <View style={__inlineStyles.s1c38cp3} />
                    <TouchableHighlight
                      onPress={this.navigationLenicaion}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopRightRadius: 10,
                          borderBottomRightRadius: 10,
                        },
                        cs(
                          financialData.lenicaion !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed3,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed3: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed3: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.lenicaion !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed3 &&
                              financialData.lenicaion !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s1p2n41n}
                          source={require('../../../assets/lenicaion.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.s9e6mzi}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            צ׳קים בניכיון
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.lenicaion !== 0
                                  ? '#1d8a50'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.lenicaion !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.lenicaion),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                  </View>

                  <View style={__inlineStyles.shfcpil}>
                    <TouchableHighlight
                      onPress={this.openLoans}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopLeftRadius: 10,
                          borderBottomLeftRadius: 10,
                        },
                        cs(
                          financialData.loans !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed4,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed4: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed4: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopLeftRadius: 10,
                            borderBottomLeftRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.loans !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed4 && financialData.loans !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s17tskjt}
                          source={require('../../../assets/loans.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            הלוואות
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.loans !== 0
                                  ? '#ef3636'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.loans !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.loans),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                    <View style={__inlineStyles.s1c38cp3} />
                    <TouchableHighlight
                      onPress={this.openDeposit}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopRightRadius: 10,
                          borderBottomRightRadius: 10,
                        },
                        cs(
                          financialData.deopsit !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed5,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed5: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed5: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.deopsit !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed5 && financialData.deopsit !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s1f28pqh}
                          source={require('../../../assets/deopsit.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            פקדונות
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.deopsit !== 0
                                  ? '#1d8a50'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.deopsit !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.deopsit),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                  </View>

                  <View style={__inlineStyles.shfcpil}>
                    <TouchableHighlight
                      onPress={this.navigationCreditCard}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopLeftRadius: 10,
                          borderBottomLeftRadius: 10,
                        },
                        cs(
                          financialData.creditCard !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed6,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed6: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed6: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopLeftRadius: 10,
                            borderBottomLeftRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.creditCard !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed6 &&
                              financialData.creditCard !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.shbz94f}
                          source={require('../../../assets/creditCard.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            כרטיסי אשראי
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.creditCard !== 0
                                  ? '#ef3636'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.creditCard !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.creditCard),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                    <View style={__inlineStyles.s1c38cp3} />
                    <TouchableHighlight
                      onPress={this.navigationSlika}
                      style={[
                        {
                          flex: 1,
                          shadowColor: '#d0d0d0',
                          shadowOffset: {
                            width: 0,
                            height: 3,
                          },
                          shadowOpacity: 1,
                          shadowRadius: 4,
                          elevation: 2,
                          height: 75,
                          borderTopRightRadius: 10,
                          borderBottomRightRadius: 10,
                        },
                        cs(
                          financialData.slika !== 0,
                          {
                            shadowOpacity: 0,
                            elevation: 0,
                          },
                          {
                            shadowOpacity: 1,
                            elevation: 2,
                          },
                        ),
                        cs(
                          this.state.pressed7,
                          {},
                          {
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ),
                      ]}
                      onHideUnderlay={() => {
                        this.setState({ pressed7: false });
                      }}
                      onShowUnderlay={() => {
                        this.setState({ pressed7: true });
                      }}
                    >
                      <View
                        style={[
                          {
                            height: 75,
                            flex: 1,
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
                            flexDirection: 'row-reverse',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                          },
                          cs(
                            financialData.slika !== 0,
                            { opacity: 0.8 },
                            { opacity: 1 },
                          ),
                          cs(
                            this.state.pressed7 && financialData.slika !== 0,
                            {
                              backgroundColor: '#ffffff',
                            },
                            {
                              backgroundColor: '#d7e5ed',
                            },
                          ),
                        ]}
                      >
                        <Image
                          style={__inlineStyles.s1y4tes0}
                          source={require('../../../assets/slika.png')}
                        />
                        <View style={__inlineStyles.s186q2g2} />
                        <View style={__inlineStyles.sjlvxgc}>
                          <Text
                            style={{
                              color: '#0f3860',
                              fontFamily: fonts.regular,
                              fontSize: sp(16),
                            }}
                          >
                            סליקת אשראי
                          </Text>
                          <Text
                            style={{
                              color:
                                financialData.slika !== 0
                                  ? '#1d8a50'
                                  : '#0f3860',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(20),
                            }}
                          >
                            {financialData.slika !== 0
                              ? getFormattedValueArray(
                                  Math.round(financialData.slika),
                                )[0]
                              : '-'}
                          </Text>
                        </View>
                      </View>
                    </TouchableHighlight>
                  </View>
                </View>
                <View style={__inlineStyles.sbyc9t}>
                  <View
                    style={{
                      backgroundColor: 'white',
                      shadowColor: '#f2f2f2',
                      shadowOpacity: 1,
                      shadowOffset: {
                        width: 0,
                        height: -4,
                      },
                      elevation: 4,
                      height: 4,
                      width: '100%',
                    }}
                  />
                </View>
                <View style={__inlineStyles.skeymeo}>
                  <Text
                    style={{
                      color: '#0f3860',
                      fontFamily: fonts.semiBold,
                      fontSize: sp(26),
                      textAlign: 'center',
                      lineHeight: 28.5,
                    }}
                  >
                    {'תנועות אחרונות'}
                  </Text>
                  {bankTrans && bankTrans.length > 0 && (
                    <TouchableOpacity onPress={this.linkToPage(BANK_ACCOUNTS)}>
                      <View style={__inlineStyles.s1bf7oi1}>
                        <Text style={styles.link}>{'לכל התנועות'}</Text>
                        <Icon
                          iconStyle={{
                            alignSelf: 'center',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                            width: 13,
                            marginTop: 3,
                          }}
                          name="chevron-small-left"
                          type="entypo"
                          size={18}
                          color={'#007ebf'}
                        />
                      </View>
                    </TouchableOpacity>
                  )}

                  {bankTrans && bankTrans.length > 0 && (
                    <AnimatedSectionList
                      getItemLayout={(data, index) => ({
                        length: DATA_ROW_HEIGHT + 1,
                        offset: (DATA_ROW_HEIGHT + 1) * index,
                        index,
                      })}
                      scrollEnabled={false}
                      onScroll={() => {
                        // const offset = e.nativeEvent.contentOffset.y
                        // if (offset <= 10) {
                        //   this.setState({ pointerEvents: 'none' })
                        // } else {
                        //   this.setState({ pointerEvents: 'auto' })
                        // }
                      }}
                      pointerEvents={pointerEvents}
                      onTouchStart={() => {
                        // this.setState({ enabledScroll: false })
                      }}
                      onMomentumScrollEnd={() => {
                        // this.setState({ enabledScroll: true })
                      }}
                      onScrollEndDrag={() => {
                        // this.setState({ enabledScroll: true })
                      }}
                      ref={this.handleSetRef}
                      nestedScrollEnabled
                      enableOnAndroid
                      stickySectionHeadersEnabled
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                      style={{
                        backgroundColor: 'white',
                        flex: 1,
                        position: 'relative',
                        // maxHeight: Dimensions.get('window').height - STATUS_BAR_HEIGHT - (IS_IOS ? 120 : 130),
                      }}
                      contentContainerStyle={[
                        {
                          flexGrow: 1,
                          paddingTop: 0,
                          paddingBottom: 0,
                        },
                      ]}
                      sections={bankTrans}
                      ListHeaderComponent={this.renderFakeHeader}
                      renderItem={this._renderItem}
                      renderSectionHeader={this.renderDetailsDataSectionHeader}
                      ItemSeparatorComponent={this.renderItemSeparator}
                      keyExtractor={item => String(item.bankTransId)}
                      scrollEventThrottle={16}
                      initialNumToRender={12}
                      maxToRenderPerBatch={12}
                      updateCellsBatchingPeriod={16}
                      windowSize={7}
                      removeClippedSubviews
                    />
                  )}

                  {bankTrans && bankTrans.length === 0 && (
                    <View style={__inlineStyles.s19mwtz}>
                      <View style={__inlineStyles.s1v1y9co}>
                        <CustomIcon
                          name={'bank-alt'}
                          size={60}
                          color={colors.blue8}
                        />
                      </View>
                      <View
                        style={[
                          styles.errorWrapper,
                          {
                            marginVertical: 10,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                        <Text
                          style={[styles.errorText, { color: colors.blue32 }]}
                        >
                          {'לא נמצאו תנועות'}
                        </Text>
                        <View
                          style={[
                            styles.errorDivider,
                            { backgroundColor: colors.blue32 },
                          ]}
                        />
                      </View>
                    </View>
                  )}
                </View>
              </Animated.ScrollView>

              <Animated.View
                onLayout={this.handleSetHeaderHeight}
                style={[styles.navbar]}
              >
                <View style={__inlineStyles.sosz75z}>
                  <Text style={styles.bankAccountTitle}>
                    {t('mainMenu:overview')}
                  </Text>
                  <View style={__inlineStyles.spfyq2m}>
                    {this.accountTitle}
                  </View>
                </View>
              </Animated.View>

              {alertDetailsIsOpen && !IS_IOS && (
                <AccountAlertDetails
                  alertState={alertState}
                  isRtl={isRtl}
                  top={180}
                  accounts={
                    xAccountsExceeded
                      ? selectedDeviantAccounts
                      : cashFlowAggregatedData && accounts
                      ? accounts.filter(a =>
                          cashFlowAggregatedData
                            .filter(
                              a =>
                                a.accountUuid !== null && a.harigaDate !== null,
                            )
                            .map(b => b.accountUuid)
                            .includes(a.companyAccountId),
                        )
                      : []
                  }
                  onSelectAccount={this.linkToPageCASHFLOW}
                  onClose={this.handleToggleAlertDetails}
                />
              )}

              {accountsModalIsOpen && accounts && accounts.length > 1 && (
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
                <CalendarModal
                  t={t}
                  dateFrom={dateFrom}
                  dateTill={dateTill}
                  onClose={this.setDatesCalendarClose}
                  onSetDates={this.onSetDates}
                  isRtl={isRtl}
                />
              )}

              <ModalWrap
                animationType="slide"
                visible={dataPopUpDetails !== false}
                title={
                  typePie === 'PAYMENT_DESC'
                    ? this.props.searchkey &&
                      this.props.searchkey.length > 0 &&
                      this.props.searchkey.length > 0 &&
                      this.props.searchkey.find(
                        it =>
                          it.paymentDescription ===
                          dataPopUpDetails.description,
                      )
                      ? this.props.searchkey.find(
                          it =>
                            it.paymentDescription ===
                            dataPopUpDetails.description,
                        ).name
                      : ''
                    : dataPopUpDetails.description
                }
                onRightPress={this.hideModalDetails}
                hardwareAccelerated={true}
                rightComponent={
                  <Icon name="chevron-right" size={24} color={colors.white} />
                }
              >
                <View style={__inlineStyles.szg1exw}>
                  <SmartList
                    getItemLayout={(d, i) => ({
                      length: 64.5,
                      offset: 64.5 * i,
                      index: i,
                    })}
                    ListEmptyComponent={
                      progressModalDetails ? (
                        <ActivityIndicator color="#999999" />
                      ) : (
                        <View />
                      )
                    }
                    ListHeaderComponent={() => this.renderHeaderModalDetails()}
                    bounces
                    bouncesZoom
                    enableOnAndroid
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    scrollEnabled
                    style={[
                      {
                        backgroundColor: 'white',
                        flex: 1,
                        position: 'relative',
                      },
                    ]}
                    contentContainerStyle={[
                      {
                        backgroundColor: 'white',
                        flexGrow: 1,
                        zIndex: 9,
                        width: '100%',
                        paddingBottom: 12,
                      },
                    ]}
                    scrollEventThrottle={IS_IOS ? 16 : 1}
                    data={dataPopUpDetails.transes}
                    renderItem={this.renderItemModalDetails}
                    ItemSeparatorComponent={
                      this.renderItemSeparatorModalDetails
                    }
                    keyExtractor={(item, index) => item.transId}
                    initialNumToRender={12}
                    maxToRenderPerBatch={12}
                    updateCellsBatchingPeriod={16}
                    windowSize={7}
                    removeClippedSubviews
                  />
                </View>
              </ModalWrap>

              {loanModalIsOpen && (
                <ModalWrap
                  title={'פרטי הלוואות'}
                  onLeftPress={this.setStates({
                    loanRow: {},
                    loanModalIsOpen: false,
                  })}
                  leftText={'סגירה'}
                  animationType="slide"
                  hardwareAccelerated={true}
                  visible
                  onRequestClose={() => {}}
                >
                  <ModalWrap
                    animationType="slide"
                    visible={showLoanRowModal}
                    statusBarTranslucent={true}
                    onRequestClose={() => {
                      // //console.log('Modal has been closed.')
                    }}
                    title={loanRow.loanName}
                    onRightPress={this.setStates({ showLoanRowModal: false })}
                    rightComponent={
                      <Icon
                        name="chevron-right"
                        size={24}
                        color={colors.white}
                      />
                    }
                  >
                    <ModalWrap
                      title={'הסרת הלוואה'}
                      onRightPress={this.setStates({ deleteLoanModal: false })}
                      rightText={'ביטול'}
                      statusBarTranslucent={true}
                      animationType="slide"
                      visible={deleteLoanModal}
                      onRequestClose={() => {}}
                    >
                      <View style={__inlineStyles.swi53k7}>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              marginBottom: 10,
                              marginTop: 10,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'center',
                            },
                          ]}
                        >
                          <Image
                            style={[
                              styles.imgIcon,
                              {
                                width: 44,
                                height: 38.5,
                                marginHorizontal: 10,
                              },
                            ]}
                            source={require('../../../assets/alertIcon.png')}
                          />
                        </View>
                        <View>
                          <Text
                            style={{
                              color: '#0f3861',
                              fontSize: sp(18),
                              lineHeight: 42,
                              fontFamily: fonts.bold,
                              textAlign: 'center',
                            }}
                          >
                            שימו לב!
                          </Text>
                        </View>

                        <View>
                          <Text
                            style={{
                              color: '#063c63',
                              fontSize: sp(16),
                              lineHeight: 26,
                              fontFamily: fonts.regular,
                              textAlign: 'center',
                            }}
                          >
                            {'ההלוואה'} {loanRow.loanName}{' '}
                            {'תוסר מהמערכת ללא אפשרות שיחזור, האם להמשיך?'}
                          </Text>
                        </View>
                        <View style={__inlineStyles.s12xdixh}>
                          <TouchableOpacity
                            style={[
                              {
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#0f3860',
                                borderRadius: 5,
                                width: 223,
                                height: 40,
                              },
                            ]}
                            onPress={this.setStates({ deleteLoanModal: false })}
                          >
                            <Text
                              style={{
                                color: '#ffffff',
                                fontSize: sp(17),
                                fontFamily: fonts.semiBold,
                                textAlign: 'center',
                              }}
                            >
                              {'ביטול'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                        <View>
                          <TouchableOpacity onPress={this.deleteRowLoan}>
                            <Text
                              style={[
                                styles.link,
                                {
                                  color: '#2aa1d9',
                                  fontSize: sp(16),
                                  fontFamily: fonts.regular,
                                  textAlign: 'center',
                                },
                              ]}
                            >
                              {'הסרת הלוואה'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </ModalWrap>

                    <View style={__inlineStyles.s16j5ps1}>
                      <View
                        style={[
                          cs(isRtl, commonStyles.row, [
                            commonStyles.rowReverse,
                          ]),
                          {
                            width: '90%',
                            marginTop: 0,
                            marginBottom: 5,
                            paddingBottom: 5,
                            paddingLeft: 0,
                            paddingRight: 0,
                            borderBottomColor: '#ddd',
                            borderBottomWidth: 1,
                            alignItems: 'center',
                            alignSelf: 'center',
                            alignContent: 'center',
                            justifyContent: 'space-between',
                          },
                        ]}
                      >
                        <View style={__inlineStyles.sstwrui}>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 30,
                                marginBottom: 3,
                                // alignItems: 'center',
                                // alignSelf: 'center',
                                // alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={{}}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                מספר חשבון
                              </Text>
                            </View>
                            <View style={{}}>
                              {loanRow.companyAccountId && (
                                <View
                                  style={[
                                    cs(!isRtl, commonStyles.row, [
                                      commonStyles.rowReverse,
                                    ]),
                                    {
                                      flexDirection: 'row-reverse',
                                      justifyContent: 'flex-end',
                                      alignItems: 'center',
                                    },
                                  ]}
                                >
                                  <AccountIcon
                                    account={accounts.find(
                                      a =>
                                        a.companyAccountId ===
                                        loanRow.companyAccountId,
                                    )}
                                  />
                                  <View style={commonStyles.spaceDivider} />
                                  <Text
                                    style={{
                                      fontFamily: fonts.regular,
                                      textAlign: 'left',
                                      color: '#063c63',
                                      fontSize: sp(15),
                                      lineHeight: 30,
                                    }}
                                  >
                                    {loanRow.bankAccountId}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 30,
                                marginBottom: 3,
                                // alignItems: 'center',
                                // alignSelf: 'center',
                                // alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={{}}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                תאריך התחלה
                              </Text>
                            </View>
                            <View style={{}}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                }}
                              >
                                {AppTimezone.moment(loanRow.loanDate).format(
                                  'DD/MM/YY',
                                )}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 30,
                                marginBottom: 3,
                                // alignItems: 'center',
                                // alignSelf: 'center',
                                // alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={{}}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                תאריך סיום
                              </Text>
                            </View>
                            <View style={{}}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                }}
                              >
                                {AppTimezone.moment(loanRow.loanFinish).format(
                                  'DD/MM/YY',
                                )}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 30,
                                marginBottom: 3,
                                // alignItems: 'center',
                                // alignSelf: 'center',
                                // alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={{}}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                ריבית שנתית
                              </Text>
                            </View>
                            <View style={{}}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(15),
                                  lineHeight: 30,
                                }}
                              >
                                {loanRow.loanIntrest}
                                {'%'}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={__inlineStyles.sdtr9rz}>
                          <View style={__inlineStyles.s37iq5r}>
                            <View style={styles.wrapPie}>
                              <LoanPie loanRow={loanRow} />
                              <View style={styles.centerPieText}>
                                <Text style={styles.centerText}>
                                  {`${
                                    loanRow.loanPayments -
                                    loanRow.paymentsNumberLeft
                                  }/${loanRow.loanPayments}`}
                                </Text>
                              </View>
                            </View>
                          </View>
                        </View>
                      </View>

                      <View style={__inlineStyles.srwmb8k}>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                                textAlign: 'right',
                              }}
                            >
                              סכום הלוואה
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.regular,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {
                                getFormattedValueArray(
                                  loanRow.loanOriginalTotal,
                                )[0]
                              }
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.bold,
                                textAlign: 'right',
                              }}
                            >
                              יתרה לסיום
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.bold,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {getFormattedValueArray(loanRow.loanTotalLeft)[0]}
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                                textAlign: 'right',
                              }}
                            >
                              תשלומים
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.regular,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {loanRow.loanPayments}
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.bold,
                                textAlign: 'right',
                              }}
                            >
                              תשלומים שנותרו
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.bold,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {loanRow.paymentsNumberLeft}
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                                textAlign: 'right',
                              }}
                            >
                              סכום התשלום הבא
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.regular,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {
                                getFormattedValueArray(
                                  loanRow.nextPaymentTotal,
                                )[0]
                              }
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginBottom: 3,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'space-between',
                            },
                          ]}
                        >
                          <View style={__inlineStyles.s1etoj60}>
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                                textAlign: 'right',
                              }}
                            >
                              תאריך התשלום הבא
                            </Text>
                          </View>
                          <View style={__inlineStyles.s1m7o2fv}>
                            <Text
                              style={{
                                fontFamily: fonts.regular,
                                textAlign: 'left',
                                color: '#063c63',
                                fontSize: sp(17),
                                lineHeight: 42,
                              }}
                            >
                              {AppTimezone.moment(
                                loanRow.loanNextPaymentDate,
                              ).format('DD/MM/YY')}
                            </Text>
                          </View>
                        </View>

                        <View
                          style={[
                            cs(isRtl, commonStyles.row, [
                              commonStyles.rowReverse,
                            ]),
                            {
                              height: 42,
                              marginTop: 20,
                              alignItems: 'center',
                              alignSelf: 'center',
                              alignContent: 'center',
                              justifyContent: 'center',
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: '#063c63',
                              fontSize: sp(15),
                              lineHeight: 42,
                              fontFamily: fonts.regular,
                            }}
                          >
                            ההלוואה נפדתה?
                          </Text>
                          <Text> </Text>
                          <TouchableOpacity
                            onPress={this.setStates({ deleteLoanModal: true })}
                          >
                            <Text
                              style={{
                                color: '#2aa1d9',
                                fontSize: sp(15),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                              }}
                            >
                              הסרה מהמערכת
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </ModalWrap>

                  <View style={__inlineStyles.sew7iid}>
                    <View>
                      <Text
                        style={{
                          color: '#0f3861',
                          fontFamily: fonts.bold,
                          fontSize: sp(18),
                          lineHeight: 40,
                          textAlign: 'right',
                        }}
                      >
                        {'נמצאו'} {loans.length} {'הלוואות'}
                      </Text>
                    </View>
                    <ScrollView>
                      {loans &&
                        loans.length > 0 &&
                        loans.map((item, index) => {
                          return (
                            <TouchableOpacity
                              key={index.toString()}
                              style={[
                                cs(!isRtl, commonStyles.row, [
                                  commonStyles.rowReverse,
                                ]),
                                {
                                  flex: 1,
                                  flexDirection: 'row-reverse',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                },
                              ]}
                              onPress={this.setStates({
                                loanRow: item,
                                showLoanRowModal: true,
                              })}
                            >
                              <View style={__inlineStyles.s6y6c8q}>
                                <Text
                                  style={{
                                    color: '#063c63',
                                    fontSize: sp(15),
                                    lineHeight: 50,
                                  }}
                                >
                                  {item.loanName}
                                </Text>
                              </View>
                              <View style={__inlineStyles.sml0je5}>
                                <Text
                                  style={{
                                    color: '#063c63',
                                    fontSize: sp(15),
                                    lineHeight: 50,
                                  }}
                                >
                                  {item.loanIntrest}
                                  {'%'}
                                </Text>
                              </View>
                              <View style={__inlineStyles.s1jvsn67}>
                                <Icon
                                  name="chevron-left"
                                  size={24}
                                  color={colors.blue34}
                                />
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                    </ScrollView>
                  </View>
                </ModalWrap>
              )}

              {depositModalIsOpen && (
                <ModalWrap
                  title={'פרטי פיקדונות'}
                  onLeftPress={this.setStates({
                    depositRow: {},
                    depositModalIsOpen: false,
                  })}
                  leftText={'סגירה'}
                  animationType="slide"
                  transparent={false}
                  statusBarTranslucent={true}
                  visible
                  onRequestClose={() => {
                    // //console.log('Modal has been closed.')
                  }}
                >
                  <ModalWrap
                    animationType="slide"
                    transparent={false}
                    visible={showDepositRowModal}
                    statusBarTranslucent={true}
                    onRequestClose={() => {
                      // //console.log('Modal has been closed.')
                    }}
                  >
                    <ModalWrap
                      animationType="slide"
                      transparent={false}
                      statusBarTranslucent={true}
                      visible={deleteDepositModal}
                      onRequestClose={() => {
                        // //console.log('Modal has been closed.')
                      }}
                    >
                      <SafeAreaView
                        edges={['top']}
                        style={__inlineStyles.sq2m0an}
                      >
                        <View style={__inlineStyles.s2ra7fo}>
                          <View style={__inlineStyles.s1k3dugt}>
                            <View
                              style={cs(
                                isRtl,
                                [
                                  {
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                  },
                                ],
                                commonStyles.rowReverse,
                              )}
                            >
                              <View style={__inlineStyles.s1m76g35}>
                                <TouchableOpacity
                                  onPress={this.setStates({
                                    deleteDepositModal: false,
                                  })}
                                >
                                  <Text
                                    style={{
                                      fontSize: sp(16),
                                      color: '#ffffff',
                                      fontFamily: fonts.semiBold,
                                    }}
                                  >
                                    {'ביטול'}
                                  </Text>
                                </TouchableOpacity>
                              </View>
                              <View style={__inlineStyles.st4fqo4}>
                                <Text
                                  style={{
                                    fontSize: sp(20),
                                    color: '#ffffff',
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                  }}
                                >
                                  {'הסרת פיקדון'}
                                </Text>
                              </View>
                              <View style={__inlineStyles.sstwps7} />
                            </View>
                          </View>

                          <View style={__inlineStyles.swi53k7}>
                            <View
                              style={[
                                cs(isRtl, commonStyles.row, [
                                  commonStyles.rowReverse,
                                ]),
                                {
                                  marginBottom: 10,
                                  marginTop: 10,
                                  alignItems: 'center',
                                  alignSelf: 'center',
                                  alignContent: 'center',
                                  justifyContent: 'center',
                                },
                              ]}
                            >
                              <Image
                                style={[
                                  styles.imgIcon,
                                  {
                                    width: 44,
                                    height: 38.5,
                                    marginHorizontal: 10,
                                  },
                                ]}
                                source={require('../../../assets/alertIcon.png')}
                              />
                            </View>
                            <View>
                              <Text
                                style={{
                                  color: '#0f3861',
                                  fontSize: sp(18),
                                  lineHeight: 42,
                                  fontFamily: fonts.bold,
                                  textAlign: 'center',
                                }}
                              >
                                שימו לב!
                              </Text>
                            </View>

                            <View>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(16),
                                  lineHeight: 26,
                                  fontFamily: fonts.regular,
                                  textAlign: 'center',
                                }}
                              >
                                {'הפיקדון'} {depositRow.typeName}{' '}
                                {'יוסר מהמערכת ללא אפשרות שיחזור, האם להמשיך?'}
                              </Text>
                            </View>
                            <View style={__inlineStyles.s12xdixh}>
                              <TouchableOpacity
                                style={[
                                  {
                                    alignItems: 'center',
                                    alignSelf: 'center',
                                    alignContent: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: '#0f3860',
                                    borderRadius: 5,
                                    width: 223,
                                    height: 40,
                                  },
                                ]}
                                onPress={this.setStates({
                                  deleteDepositModal: false,
                                })}
                              >
                                <Text
                                  style={{
                                    color: '#ffffff',
                                    fontSize: sp(17),
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                  }}
                                >
                                  {'ביטול'}
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <View>
                              <TouchableOpacity onPress={this.deleteRowDeposit}>
                                <Text
                                  style={[
                                    styles.link,
                                    {
                                      color: '#2aa1d9',
                                      fontSize: sp(16),
                                      fontFamily: fonts.regular,
                                      textAlign: 'center',
                                    },
                                  ]}
                                >
                                  {'הסרת פיקדון'}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      </SafeAreaView>
                    </ModalWrap>

                    <SafeAreaView
                      edges={['top']}
                      style={__inlineStyles.sq2m0an}
                    >
                      <View style={__inlineStyles.s2ra7fo}>
                        <View style={__inlineStyles.s1k3dugt}>
                          <View
                            style={cs(
                              isRtl,
                              [
                                {
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                },
                              ],
                              commonStyles.rowReverse,
                            )}
                          >
                            <View style={__inlineStyles.sap0u7y}>
                              <TouchableOpacity
                                onPress={this.setStates({
                                  showDepositRowModal: false,
                                })}
                              >
                                <View>
                                  <Icon
                                    name="chevron-right"
                                    size={24}
                                    color={colors.white}
                                  />
                                </View>
                              </TouchableOpacity>
                            </View>
                            <View style={__inlineStyles.st4fqo4}>
                              <Text
                                style={{
                                  fontSize: sp(20),
                                  color: '#ffffff',
                                  fontFamily: fonts.semiBold,
                                }}
                              >
                                {depositRow.typeName}
                              </Text>
                            </View>
                            <View style={__inlineStyles.sstwps7} />
                          </View>
                        </View>

                        <View style={__inlineStyles.s1x757t5}>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                marginBottom: 10,
                                marginTop: 10,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                              },
                            ]}
                          >
                            <CustomIcon
                              name={'deposits'}
                              size={80}
                              color={colors.blue8}
                            />
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginBottom: 3,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={__inlineStyles.s1etoj60}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(17),
                                  lineHeight: 42,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                מספר חשבון
                              </Text>
                            </View>
                            <View style={__inlineStyles.s1m7o2fv}>
                              {depositRow.companyAccountId && (
                                <Text
                                  style={{
                                    fontFamily: fonts.regular,
                                    textAlign: 'left',
                                    color: '#063c63',
                                    fontSize: sp(17),
                                    lineHeight: 42,
                                  }}
                                >
                                  {t(
                                    `bankName:${
                                      accounts.find(
                                        a =>
                                          a.companyAccountId ===
                                          depositRow.companyAccountId,
                                      ).bankId
                                    }`,
                                  )}{' '}
                                  {depositRow.bankAccountId}
                                </Text>
                              )}
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginBottom: 3,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={__inlineStyles.s1etoj60}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(17),
                                  lineHeight: 42,
                                  fontFamily: fonts.semiBold,
                                  textAlign: 'right',
                                }}
                              >
                                סכום הפיקדון
                              </Text>
                            </View>
                            <View style={__inlineStyles.s1m7o2fv}>
                              <Text
                                style={{
                                  fontFamily: fonts.semiBold,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(17),
                                }}
                              >
                                {
                                  getFormattedValueArray(
                                    depositRow.depositAsTotal,
                                  )[0]
                                }
                              </Text>
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginBottom: 3,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={__inlineStyles.s1etoj60}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(17),
                                  lineHeight: 42,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                תאריך הפקדה
                              </Text>
                            </View>
                            <View style={__inlineStyles.s1m7o2fv}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(17),
                                }}
                              >
                                {AppTimezone.moment(
                                  depositRow.depositDate,
                                ).format('DD/MM/YY')}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginBottom: 3,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={__inlineStyles.s1etoj60}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(17),
                                  lineHeight: 42,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                תאריך פרעון
                              </Text>
                            </View>
                            <View style={__inlineStyles.s1m7o2fv}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(17),
                                }}
                              >
                                {AppTimezone.moment(depositRow.dueDate).format(
                                  'DD/MM/YY',
                                )}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginBottom: 3,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'space-between',
                              },
                            ]}
                          >
                            <View style={__inlineStyles.s1etoj60}>
                              <Text
                                style={{
                                  color: '#063c63',
                                  fontSize: sp(17),
                                  lineHeight: 42,
                                  fontFamily: fonts.regular,
                                  textAlign: 'right',
                                }}
                              >
                                תאריך יציאה קרוב
                              </Text>
                            </View>
                            <View style={__inlineStyles.s1m7o2fv}>
                              <Text
                                style={{
                                  fontFamily: fonts.regular,
                                  textAlign: 'left',
                                  color: '#063c63',
                                  fontSize: sp(17),
                                }}
                              >
                                {AppTimezone.moment(
                                  depositRow.depositExistStation,
                                ).format('DD/MM/YY')}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              cs(isRtl, commonStyles.row, [
                                commonStyles.rowReverse,
                              ]),
                              {
                                height: 42,
                                marginTop: 40,
                                alignItems: 'center',
                                alignSelf: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                              },
                            ]}
                          >
                            <Text
                              style={{
                                color: '#063c63',
                                fontSize: sp(15),
                                lineHeight: 42,
                                fontFamily: fonts.regular,
                              }}
                            >
                              הפיקדון נפרע?
                            </Text>
                            <Text> </Text>
                            <TouchableOpacity
                              onPress={this.setStates({
                                deleteDepositModal: true,
                              })}
                            >
                              <Text
                                style={{
                                  color: '#2aa1d9',
                                  fontSize: sp(15),
                                  lineHeight: 42,
                                  fontFamily: fonts.regular,
                                }}
                              >
                                הסרה מהמערכת
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </SafeAreaView>
                  </ModalWrap>

                  <View style={__inlineStyles.sew7iid}>
                    <View style={__inlineStyles.scp3n5j}>
                      <Text
                        style={{
                          color: '#0f3861',
                          fontFamily: fonts.bold,
                          fontSize: sp(18),
                          lineHeight: 40,
                          textAlign: 'right',
                        }}
                      >
                        {'נמצאו'} {deposit.length} {'פיקדונות'}
                      </Text>
                    </View>
                    <ScrollView>
                      {deposit &&
                        deposit.length > 0 &&
                        deposit.map((item, index) => {
                          return (
                            <TouchableOpacity
                              key={index.toString()}
                              style={[
                                cs(!isRtl, commonStyles.row, [
                                  commonStyles.rowReverse,
                                ]),
                                {
                                  flex: 1,
                                  flexDirection: 'row-reverse',
                                  justifyContent: 'flex-end',
                                  alignItems: 'center',
                                },
                              ]}
                              onPress={this.setStates({
                                depositRow: item,
                                showDepositRowModal: true,
                              })}
                            >
                              <View style={__inlineStyles.si5fsfd}>
                                <Text
                                  style={{
                                    color: '#063c63',
                                    fontSize: sp(15),
                                    lineHeight: 50,
                                  }}
                                >
                                  {item.typeName}
                                </Text>
                              </View>
                              <View style={__inlineStyles.s1jvsn67}>
                                <Icon
                                  name="chevron-left"
                                  size={24}
                                  color={'#063c63'}
                                />
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                    </ScrollView>
                  </View>
                </ModalWrap>
              )}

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
              {lockedModalIsOpen && (
                <BlockedModal
                  title={'שחרור חסימה'}
                  onClose={this.lockedModalIsOpenClose}
                  onOpenBankSite={this.handleOpenBankSite}
                />
              )}
              <View
                style={{
                  flexDirection: 'column',
                  alignSelf: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                  alignContent: 'center',
                  height: 33.5,
                  width: 33.5,
                  backgroundColor:
                    statusNotValid || hasHeaderAlert ? '#ef3636' : '#0addc1',
                  borderRadius: 16.75,
                  position: 'absolute',
                  elevation: 6,
                  zIndex: 60,
                  top: 79,
                  right: 22.5,
                }}
              >
                <Icon
                  name={
                    statusNotValid || hasHeaderAlert ? 'exclamation' : 'check'
                  }
                  type={
                    statusNotValid || hasHeaderAlert
                      ? 'material-community'
                      : 'feather'
                  }
                  size={20}
                  color={'#ffffff'}
                />
              </View>

              {this.props.alerts.showAlertPopupCompany && (
                <Animated.View
                  style={[__inlineStyles.s1mws4vf, { opacity: fadeAnim }]}
                >
                  <TouchableOpacity
                    style={__inlineStyles.s1aickq7}
                    onPress={this.animatedTime}
                  />
                  <View
                    style={{
                      marginTop: 55,
                      maxHeight: Dimensions.get('window').height - 160,
                      height: this.height,
                      width: 348,
                      backgroundColor: '#ffffff',
                      borderRadius: 15,
                      zIndex: 10,
                      shadowColor: '#a0a0a0',
                      shadowOffset: {
                        width: 0,
                        height: 0,
                      },
                      shadowOpacity: 0.8,
                      shadowRadius: 4,
                      elevation: 2,
                      paddingHorizontal: 10,
                      paddingVertical: 8,
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <TouchableOpacity
                      style={__inlineStyles.si6e0t2}
                      onPress={this.animatedTime}
                    >
                      <Icon
                        name="close"
                        type="material-community"
                        size={25}
                        color={'#022258'}
                      />
                    </TouchableOpacity>

                    <ScrollView style={__inlineStyles.sew7iid}>
                      <Text
                        style={{
                          color: '#0f3860',
                          fontSize: sp(24),
                          lineHeight: 26,
                          fontFamily: fonts.bold,
                          textAlign: 'center',
                          marginBottom: 10,
                        }}
                      >
                        שימו לב
                      </Text>
                      <Text
                        onLayout={e => {
                          const { height } = e.nativeEvent.layout;
                          this.height = height + 100;
                        }}
                        style={{
                          color: '#0f3860',
                          fontSize: sp(18),
                          lineHeight: 20,
                          fontFamily: fonts.regular,
                          textAlign: 'center',
                        }}
                      >
                        {this.props.alerts.showAlertPopupCompany}
                      </Text>
                    </ScrollView>
                  </View>
                </Animated.View>
              )}

              {openPopupAfterUpgrade && (
                <Animated.View
                  style={[__inlineStyles.sukrjxr, { opacity: fadeAnimUpgrade }]}
                >
                  <TouchableOpacity
                    style={__inlineStyles.s1aickq7}
                    onPress={this.animatedTimeSuc}
                  />
                  <View
                    style={{
                      marginTop: 55,
                      width: 357.5,
                      height: 228,
                      backgroundColor: '#ffffff',
                      borderRadius: 15,
                      zIndex: 10,
                      shadowColor: '#a0a0a0',
                      shadowOffset: {
                        width: 0,
                        height: 0,
                      },
                      shadowOpacity: 0.8,
                      shadowRadius: 4,
                      elevation: 2,
                      paddingHorizontal: 0,
                      paddingVertical: 10,
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <Image
                      style={[
                        styles.imgIcon,
                        {
                          width: 357.5,
                          height: 228,
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          left: 0,
                          top: 0,
                        },
                      ]}
                      source={require('../../../assets/bgPopUpgrade.png')}
                    />

                    <TouchableOpacity
                      style={__inlineStyles.s1aaly7j}
                      onPress={this.animatedTimeSuc}
                    >
                      <Icon
                        name="close"
                        type="material-community"
                        size={25}
                        color={'#022258'}
                      />
                    </TouchableOpacity>

                    <View style={__inlineStyles.s5aczaw}>
                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(20),
                          lineHeight: 42,
                          fontFamily: fonts.semiBold,
                        }}
                      >
                        {'ברוכים הבאים ל'}
                      </Text>
                      <Image
                        style={[
                          {
                            alignSelf: 'center',
                            resizeMode: 'contain',
                            width: 100.5,
                            marginRight: 5,
                          },
                        ]}
                        source={require('../../../assets/logoUpgrade.png')}
                      />
                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(20),
                          lineHeight: 42,
                          fontFamily: fonts.semiBold,
                        }}
                      >
                        {' לעסקים'}
                      </Text>
                    </View>

                    <Text
                      style={{
                        color: '#022258',
                        fontSize: sp(17.5),
                        fontFamily: fonts.regular,
                        textAlign: 'center',
                        marginBottom: 20,
                        marginTop: 0,
                      }}
                    >
                      {'הינך צופה במערכת המשודרגת שלך לניהול\n' +
                        'תזרים מזומנים, נציגנו יצרו איתך קשר להדרכה\n' +
                        'אישית על המוצר'}
                    </Text>

                    <View style={__inlineStyles.srhq1s0} />
                    <View style={__inlineStyles.s5aczaw}>
                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(13.5),
                          fontFamily: fonts.light,
                        }}
                      >
                        {'אנחנו מזמינים אותך למרכז העזרה שלנו המופיע תחת'}
                      </Text>
                      <Image
                        style={[
                          {
                            alignSelf: 'center',
                            resizeMode: 'contain',
                            width: 8.5,
                            marginRight: 5,
                          },
                        ]}
                        source={require('../../../assets/quPopupUpgrade.png')}
                      />
                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(13.5),
                          fontFamily: fonts.light,
                        }}
                      >
                        {' בתפריט'}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: '#022258',
                        textAlign: 'center',
                        fontSize: sp(13.5),
                        fontFamily: fonts.light,
                      }}
                    >
                      {
                        'הראשי הכולל סרטונים, שאלות נפוצות, קריאת שירות ומילון מונחים'
                      }
                    </Text>
                  </View>
                </Animated.View>
              )}

              {this.props.companyUi.biziboxTrialExpired !== false && (
                <Animated.View
                  style={[
                    __inlineStyles.s1490nuf,
                    { opacity: fadeAnimBiziboxTrialExpired },
                  ]}
                >
                  <TouchableOpacity
                    style={__inlineStyles.s15fc1zj}
                    onPress={this.animatedTimeBiziboxTrialExpired}
                  />

                  <View
                    style={{
                      marginTop: 55,
                      width: 715 / 2,
                      height: 342 / 2,
                      backgroundColor: '#ffffff',
                      borderRadius: 5,
                      zIndex: 999,
                      shadowColor: '#a0a0a0',
                      shadowOffset: {
                        width: 0,
                        height: 0,
                      },
                      shadowOpacity: 0.8,
                      shadowRadius: 4,
                      elevation: 33,
                      paddingHorizontal: 0,
                      paddingVertical: 0,
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                    }}
                  >
                    {showLastRowPopup && (
                      <View style={__inlineStyles.s7xhp1d}>
                        <TouchableOpacity
                          style={__inlineStyles.s1z4i0}
                          onPress={this.animatedTimeBiziboxTrialExpired}
                        >
                          <Icon
                            name="close"
                            type="material-community"
                            size={25}
                            color={'#022258'}
                          />
                        </TouchableOpacity>
                        <Image
                          style={__inlineStyles.scbnag2}
                          source={require('../../../assets/logoB.png')}
                        />
                        <Text
                          style={{
                            marginTop: 15,
                            color: '#022258',
                            fontSize: sp(17),
                            lineHeight: 30,
                            fontFamily: fonts.semiBold,
                          }}
                        >
                          {'אנחנו שמחים שבחרת להצטרף ל- bizibox לעסקים'}
                        </Text>

                        <Text
                          style={{
                            color: '#022258',
                            fontSize: sp(17),
                            lineHeight: 30,
                            fontFamily: fonts.regular,
                          }}
                        >
                          {'אנו תמיד כאן לשרותך'}
                        </Text>
                      </View>
                    )}
                    {!showLastRowPopup && (
                      <Fragment>
                        <TouchableOpacity
                          style={__inlineStyles.s1z4i0}
                          onPress={this.animatedTimeBiziboxTrialExpired}
                        >
                          <Icon
                            name="close"
                            type="material-community"
                            size={25}
                            color={'#022258'}
                          />
                        </TouchableOpacity>
                        <View style={__inlineStyles.s13z5fl3}>
                          <Text
                            style={{
                              color: '#022258',
                              fontSize: sp(16),
                              lineHeight: 34,
                              fontFamily: fonts.semiBold,
                            }}
                          >
                            {'נותרו עוד'}
                          </Text>
                          <Text
                            style={{
                              color: '#022258',
                              fontSize: sp(16),
                              paddingHorizontal: 3,
                              lineHeight: 34,
                              fontFamily: fonts.semiBold,
                            }}
                          >
                            {this.props.companyUi.biziboxTrialExpired}
                          </Text>
                          <Text
                            style={{
                              color: '#022258',
                              fontSize: sp(16),
                              lineHeight: 34,
                              fontFamily: fonts.semiBold,
                            }}
                          >
                            {'ימים לתום תקופת הניסיון ב- bizibox לעסקים'}
                          </Text>
                        </View>

                        <Text
                          style={{
                            color: '#022258',
                            fontSize: sp(15),
                            fontFamily: fonts.regular,
                            textAlign: 'center',
                            marginTop: 7,
                          }}
                        >
                          {'לידיעתך בסיום חודש הניסיון תועבר חזרה ל- bizibox'}
                        </Text>

                        <TouchableOpacity onPress={this.denyUpgrade}>
                          <Text
                            style={{
                              color: '#038ed6',
                              fontFamily: fonts.regular,
                              fontSize: sp(14),
                              textAlign: 'center',
                              marginTop: 13.5,
                              marginBottom: 7,
                            }}
                          >
                            {'אני רוצה לחזור עכשיו'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={this.approveUpgrade}
                          style={__inlineStyles.syjkdej}
                        >
                          <Text
                            style={{
                              color: '#ffffff',
                              fontFamily: fonts.semiBold,
                              fontSize: sp(18.5),
                              textAlign: 'center',
                            }}
                          >
                            {'לאישור תשלום'}
                          </Text>
                        </TouchableOpacity>
                      </Fragment>
                    )}
                  </View>
                </Animated.View>
              )}

              {showtrialBlocked && this.props.companyUi.trialBlockedPopup && (
                <ModalWrap
                  animationType="slide"
                  hardwareAccelerated={true}
                  statusBarTranslucent={true}
                  visible={this.props.companyUi.trialBlockedPopup}
                >
                  <Animated.View style={__inlineStyles.s48figh}>
                    <TouchableOpacity
                      style={__inlineStyles.s1aickq7}
                      onPress={this.animatedTimeBiziboxTrialExpired}
                    />

                    <View
                      style={{
                        marginTop: 130,
                        width: 715 / 2,
                        height: 276 / 2,
                        backgroundColor: '#ffffff',
                        borderRadius: 5,
                        zIndex: 10,
                        shadowColor: '#a0a0a0',
                        shadowOffset: {
                          width: 0,
                          height: 0,
                        },
                        shadowOpacity: 0.8,
                        shadowRadius: 4,
                        elevation: 33,
                        paddingHorizontal: 0,
                        paddingVertical: 0,
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                      }}
                    >
                      {showLastRowPopup && (
                        <View style={__inlineStyles.s7xhp1d}>
                          <TouchableOpacity
                            style={__inlineStyles.s1ouk9ea}
                            onPress={this.animatedTimeBiziboxTrialExpired}
                          >
                            <Icon
                              name="close"
                              type="material-community"
                              size={25}
                              color={'#022258'}
                            />
                          </TouchableOpacity>
                          <Image
                            style={__inlineStyles.s1utzu52}
                            source={require('../../../assets/logoB.png')}
                          />
                          <Text
                            style={{
                              marginTop: 0,
                              color: '#022258',
                              fontSize: sp(17),
                              lineHeight: 24,
                              fontFamily: fonts.semiBold,
                            }}
                          >
                            {'אנחנו שמחים שבחרת להצטרף ל- bizibox לעסקים'}
                          </Text>

                          <Text
                            style={{
                              color: '#022258',
                              fontSize: sp(17),
                              lineHeight: 24,
                              fontFamily: fonts.regular,
                            }}
                          >
                            {'אנו תמיד כאן לשרותך'}
                          </Text>
                        </View>
                      )}
                      {!showLastRowPopup && (
                        <Fragment>
                          <TouchableOpacity
                            style={__inlineStyles.s1z4i0}
                            onPress={this.animatedTimeBiziboxTrialExpired}
                          >
                            <Icon
                              name="close"
                              type="material-community"
                              size={25}
                              color={'#022258'}
                            />
                          </TouchableOpacity>
                          <View style={__inlineStyles.s13z5fl3}>
                            <Text
                              style={{
                                color: '#022258',
                                fontSize: sp(16),
                                lineHeight: 34,
                                fontFamily: fonts.semiBold,
                              }}
                            >
                              {'למעבר ל- bizibox לעסקים - נא לאשר את התשלום'}
                            </Text>
                          </View>

                          <TouchableOpacity
                            onPress={this.approveUpgrade}
                            style={__inlineStyles.s1yr6oww}
                          >
                            <Text
                              style={{
                                color: '#ffffff',
                                fontFamily: fonts.semiBold,
                                fontSize: sp(18.5),
                                textAlign: 'center',
                              }}
                            >
                              {'אישור תשלום'}
                            </Text>
                          </TouchableOpacity>
                        </Fragment>
                      )}
                    </View>
                  </Animated.View>
                </ModalWrap>
              )}

              {this.props.companyUi.biziboxDowngradeDate !== false && (
                <Animated.View
                  style={[
                    __inlineStyles.s1lvcfar,
                    { opacity: fadeAnimApproveDowngrade },
                  ]}
                >
                  <TouchableOpacity
                    style={__inlineStyles.s15fc1zj}
                    onPress={this.approveDowngrade}
                  />

                  <View
                    style={{
                      marginTop: 55,
                      width: 715 / 2,
                      height: 310 / 2,
                      backgroundColor: '#ffffff',
                      borderRadius: 5,
                      zIndex: 999,
                      shadowColor: '#a0a0a0',
                      shadowOffset: {
                        width: 0,
                        height: 0,
                      },
                      shadowOpacity: 0.8,
                      shadowRadius: 4,
                      elevation: 33,
                      paddingHorizontal: 0,
                      paddingVertical: 0,
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <View style={__inlineStyles.s7xhp1d}>
                      <TouchableOpacity
                        style={__inlineStyles.s126ba31}
                        onPress={this.approveDowngrade}
                      >
                        <Icon
                          name="close"
                          type="material-community"
                          size={25}
                          color={'#022258'}
                        />
                      </TouchableOpacity>

                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(18),
                          paddingHorizontal: 3,
                          fontFamily: fonts.regular,
                        }}
                      >
                        {user.userName},
                      </Text>

                      <Text
                        style={{
                          color: '#022258',
                          fontSize: sp(16),
                          paddingHorizontal: 3,
                          fontFamily: fonts.regular,
                          textAlign: 'center',
                          marginTop: 7,
                        }}
                      >
                        {'בהמשך לבקשתכם הנכם מועברים למוצר bizibox'}
                      </Text>

                      <TouchableOpacity
                        onPress={this.approveDowngrade}
                        style={__inlineStyles.s17rv682}
                      >
                        <Text
                          style={{
                            color: '#ffffff',
                            fontFamily: fonts.semiBold,
                            fontSize: sp(18.5),
                            textAlign: 'center',
                          }}
                        >
                          {'אישור'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Animated.View>
              )}
              {this.props.companies && this.props.currentCompanyId && (
                <BottomSheetMutavim
                  navigation={navigation}
                  dispatch={this.props.dispatch}
                  company={this.props.companies.find(
                    acc => acc.companyId === this.props.currentCompanyId,
                  )}
                />
              )}
            </View>
          </Fragment>
        );
    }
}

export default connect(state => ({
    globalParams: state.globalParams,
    user: state.user,
    companies: state.companies,
    isRtl: state.isRtl,
    alerts: state.alerts,
    currentCompanyId: state.currentCompanyId,
    companyUi: state.companyUi,
    accounts: getAccount(state),
    accountGroups: getAccountGroups(state),
    accountTodayTrans: state.accountTodayTrans,
    bankTrans: getAccountBankTransBySections(state),
    accountBalanceChartData: state.cashFlowBalanceChartData,
    screenMode: state.bankAccountScreenMode,
    searchkey: state.searchkey,
    openedBottomSheet: state.openedBottomSheet,
}))(withTranslation()(OverviewScreen));
