/* eslint-disable no-unused-vars */
import React, {Fragment} from "react";
import {
    ActionSheetIOS,
    Alert,
    Animated,
    AppState,
    Dimensions,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import Modal from '../../components/Modal/AppModal';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Picker} from "@react-native-picker/picker";
import {connect} from "react-redux";
import {DrawerActions} from "@react-navigation/native";
import CustomIcon from "../../components/Icons/Fontello";
import {Button, CheckBox, Divider, Icon} from "@rneui/base";
import DropdownPanel from "./DropdownPanel";
import {withTranslation} from "react-i18next";
import {combineStyles as cs, goTo, goToAndReset, sp} from "../../utils/func";
import ModalWrap from '../../components/Modal/Modal';

import {
    ARCHIVES,
    BANK_ACCOUNTS,
    BANK_MATCH,
    BUDGET,
    CASH_FLOW,
    CHECKS,
    CREDIT_CARD,
    CYCLIC_TRANS,
    GOT_ABSORBED,
    HELP,
    LANDING,
    LOGIN,
    MUTAVIM,
    OVERVIEW,
    PACKAGES,
    SETTINGS,
    SIGNUP,
    SLIKA,
    UPLOADING_DOCUMENTS,
    WAITING_ABSORBED,
} from "../../constants/navigation";
import {getCompanies, selectCompany} from "../../redux/actions/company";
import {logout} from "../../redux/actions/auth";
import styles from "./DrawerStyles";
import commonStyles from "../../styles/styles";
import {colors, fonts} from "../../styles/vars";
import {IS_IOS, USER_SCREENS} from "../../constants/common";
import {getAccounts} from "../../redux/actions/account";
import DeviceInfo from "react-native-device-info";
import {setCompanyUi} from "../../redux/actions/companyUi";
import {setAlerts} from "../../redux/actions/alerts";
import {
    activateUserApi,
    approveUpgradeApi,
    createApiTokenApi,
    getVersionApi,
    hideTaryaPopupApi,
    oneAccountPopUpApi,
    updateAgreementCompaniesConfirmationApi,
    updateAgreementConfirmationApi,
    usersActivityApi,
} from "../../api";
import {getApp} from "@react-native-firebase/app";
import {
    AuthorizationStatus,
    getInitialNotification,
    getMessaging,
    hasPermission,
    onMessage,
    onNotificationOpenedApp,
} from "@react-native-firebase/messaging";
import Toast from "react-native-root-toast";
import AppTimezone from "../../utils/appTimezone";
import {setGlobalParams, setMutavimScreenBottomSheetTimes, setTaryePopupTimes} from "../../redux/actions/user";
import {BANK_ACCOUNTS_TAB, CREDIT_CARDS_TAB, PAYMENTS_TO_BIZIBOX_TAB} from "../../constants/settings";
import BottomSheetBudgetNav from "../BottomSheetMutavim/BottomSheetBudgetNav";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as RNLocalize from "react-native-localize";


const __inlineStyles = StyleSheet.create({
    s1r4vsgb: {
        position: "absolute",
        bottom: -100,
    },
    sarjntl: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 999999,
        height: "100%",
        width: "100%",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "flex-end",
        alignContent: "center",
    },
    s70966u: {
        backgroundColor: "black",
        opacity: 0.7,
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 999999,
        height: "100%",
        width: "100%",
    },
    sg6tyye: {
        width: "100%",
        zIndex: 9999999,
        backgroundColor: "white",
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        height: 450,
        position: "absolute",
        right: 0,
        bottom: 0,
        left: 0,
    },
    s1hcxob8: {height: 160,},
    sxiz9cz: {
        flex: 1,
        position: "relative",
    },
    s1kixr76: {
        height: 32,
        width: "100%",
    },
    sghjeq0: {
        marginBottom: 20,
        marginTop: 15,
    },
    ske9rkt: {marginRight: 25,},
    sg4ybdb: {
        flexDirection: "row-reverse",
        alignSelf: "flex-end",
        justifyContent: "center",
    },
    s1eddsxr: {paddingHorizontal: 2,},
    s6spbuf: {
        marginHorizontal: 15,
        marginVertical: 10,
    },
    s1dkvhay: {
        flexDirection: "row-reverse",
        alignSelf: "center",
        justifyContent: "center",
        alignItems: "center",
        alignContent: "center",
    },
    s7eksou: {
        flex: 1,
        marginTop: 0,
        paddingTop: 0,
        position: "relative",
        backgroundColor: "#ffffff",
    },
    s17sntrn: {
        width: "100%",
        height: "100%",
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
        flex: 1,
        zIndex: 2,
        alignItems: "center",
        justifyContent: "center",
        alignContent: "center",
        alignSelf: "center",
    },
    s149bb2e: {
        width: 204,
        height: 230,
    },
    s1ssw528: {
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "center",
        alignContent: "center",
        alignSelf: "center",
    },
    s1hwdt7n: {
        width: 80.5,
        height: 19.5,
    },
    skxu90h: {
        position: "absolute",
        bottom: 0,
        right: 0,
        left: 0,
        width: "100%",
        height: 381.5,
        zIndex: 1,
    },
    s1awyglj: {
        opacity: 1,
        position: "absolute",
        bottom: 0,
        right: 0,
        left: 0,
        top: 0,
        zIndex: 9,
        elevation: 9,
        height: "100%",
        width: "100%",
        flexDirection: "row",
        alignSelf: "center",
        justifyContent: "center",
        alignItems: "flex-start",
        alignContent: "center",
    },
    s18aey55: {
        position: "absolute",
        bottom: 0,
        right: 0,
        left: 0,
        top: 0,
        zIndex: 9,
        height: "100%",
        width: "100%",
        backgroundColor: "#cccccc",
        opacity: 0.7,
    },
    s7mum01: {
        borderWidth: 1,
        borderColor: "#f3ca35",
        marginHorizontal: 5,
        marginVertical: 5,
        flex: 1,
        width: "97%",
        borderRadius: 5,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
    },
    snjr88i: {
        height: 20,
        marginBottom: 5,
        marginTop: 5,
        alignSelf: "flex-start",
        marginLeft: 10,
    },
    svhy7li: {
        width: 73 / 2,
        height: 74 / 2,
        alignSelf: "center",
        marginBottom: 5,
    },
    sxsa5bc: {
        height: 20,
        marginBottom: 10,
        marginTop: 5,
        alignSelf: "flex-start",
        marginLeft: 10,
    },
    syc2rlz: {
        width: "100%",
        flexDirection: "row-reverse",
        justifyContent: "center",
        alignItems: "flex-end",
        alignContent: "center",
        alignSelf: "center",
        height: 34,
        backgroundColor: "#dde7f1",
    },
    s1lgid9y: {
        marginTop: 20,
        marginBottom: 7,
        width: 397 / 2,
        height: 69 / 2,
        backgroundColor: "#022258",
        alignSelf: "center",
        alignItems: "center",
        alignContent: "center",
        justifyContent: "center",
        flexDirection: "column",
        borderRadius: 6,
    },
    s1swzwc2: {
        height: 20,
        marginBottom: 5,
        marginTop: 5,
        alignSelf: "flex-start",
        marginLeft: 5,
    },
    sxgo5z: {
        height: 20,
        marginBottom: 5,
        marginTop: 0,
        alignSelf: "flex-start",
        marginLeft: 5,
    },
    s45m0u0: {
        height: 28,
        borderBottomColor: "#cbcccc",
        borderBottomWidth: 2,
        flexDirection: "row-reverse",
        justifyContent: "flex-start",
        alignItems: "center",
        alignContent: "center",
        marginHorizontal: 10,
        marginTop: 0,
        width: "97%",
    },
    s1smyam4: {
        marginRight: -6,
        marginTop: -3,
    },
    s1dn2cyx: {
        fontFamily: fonts.bold,
        textAlign: "center",
    },
    smmolme: {fontFamily: fonts.bold},
    sd4wuv8: {color: "#038ed6",},
    sh99u01: {
        flexDirection: "column",
        marginHorizontal: 20,
        marginBottom: 20,
    },
    s1nqzazw: {marginBottom: 10,},
    sq57r0m: {
        flexDirection: "column",
        paddingTop: 15,
        paddingRight: 5,
    },
    s107liiz: {flexDirection: "row-reverse",},
    s1nqzbsb: {marginBottom: 22,},
    s114xqgy: {
        flexDirection: "column",
        paddingTop: 0,
        paddingRight: 5,
    },
    s1dc8mkm: {
        flexDirection: "row",
        justifyContent: "center",
    },
    s2eyadf: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        alignContent: "center",
    }
});

export const BUNDLE_ID = DeviceInfo.getBundleId();
export const VERSION = DeviceInfo.getVersion();
export const IS_DEV = BUNDLE_ID.endsWith("dev");
const notificationsIfHasPermissionButtonAlert = () =>
    Alert.alert(
        "בקשת הרשאת גישה לשליחת התראות",
        "לצורך שליחת התראות אנו צריכים הרשאה, לאישור ההרשאה עברו למסך הגדרות",
        [
            {
                text: "ביטול",
                onPress: () => console.log("Cancel Pressed"),
                style: "cancel",
            },
            {
                text: "עברו להגדרות",
                onPress: () => {
                    if (IS_IOS) {
                        Linking.openURL("app-settings://");
                    } else {
                        Linking.openSettings();
                    }
                },
            },
        ],
        {cancelable: false},
    );

class Drawer extends React.PureComponent {
    _toggleCache = new Map();
    getToggleHandler = (i) => {
        if (!this._toggleCache.has(i)) {
            this._toggleCache.set(i, () => {
                const { currentOpenMenuIndex } = this.state || {};
                this.setState({ currentOpenMenuIndex: currentOpenMenuIndex === i ? null : i });
            });
        }
        return this._toggleCache.get(i);
    };
    constructor(props) {
        super(props);
        this._timeouts = [];
        this._setTimeout = (fn, ms) => {
            const id = this._setTimeout(fn, ms);
            this._timeouts.push(id);
            return id;
        };
        const routeName = this.getActiveRouteName(props.state);
        this.state = {
            routeName: routeName,
            showModalAgreementOcrPilot2: false,
            showModalAgreementMETZALEM2: false,
            showModalAgreement: false,
            appAgreementConfirmation: false,
            sendMarketingInformation: false,
            changeCompany: false,
            companiesList: [],
            alertState: false,
            currentOpenMenuIndex: 0,
            openAccListAndroid: false,
            appState: AppState.currentState,
            appStateBgTime: null,
            companyIdSelected: null,
            dontShowAgain: false,
            fadeAnimBiziboxTrialExpired: new Animated.Value(1),
            showLastRowPopup: false,
            showtrialBlocked: false,
            badgetPopup: false,
            showOneAccount: null,
        };
    }

    findParentIndexByName(menu, targetName) {
        for (let i = 0; i < menu.length; i++) {
            const parent = menu[i];
            if (parent.name === targetName) return i;
            if (Array.isArray(parent.children)) {
                for (const child of parent.children) {
                    if (child && child.name === targetName) return i;
                }
            }
        }
        return -1;
    }

    get menu() {
        const {t} = this.props;
        const isLight = (this.props.companyUi && this.props.companyUi.isLight);
        const ocrPilot = this.props.globalParams.ocrPilot;
        const localeKey = t && t.language ? t.language : '';
        const cacheKey = `${isLight ? '1' : '0'}|${ocrPilot ?? 'null'}|${localeKey}`;
        if (!this._menuCache) this._menuCache = {key: null, value: null};
        if (this._menuCache.key === cacheKey && this._menuCache.value) {
            return this._menuCache.value;
        }
        // const isAccountant = user.accountant
        const isOcrPilot = ocrPilot !== undefined && (ocrPilot === 1 || ocrPilot === 3);
        if (isOcrPilot) {
            if (ocrPilot === 1) {
                const menuValue = [
                    {
                        title: t("mainMenu:documentManagement"),
                        icon: "uploading-documents",
                        children: [
                            {
                                title: t("mainMenu:uploadingDocuments"),
                                name: UPLOADING_DOCUMENTS,
                            },
                            {
                                title: t("mainMenu:archives"),
                                name: ARCHIVES,
                            },
                            {
                                title: t("mainMenu:GOT_ABSORBED"),
                                name: GOT_ABSORBED,
                            },
                            {
                                title: t("mainMenu:WAITING_ABSORBED"),
                                name: WAITING_ABSORBED,
                            },
                        ],
                    },
                    {
                        title: t("mainMenu:budget"),
                        icon: "bag",
                        name: LANDING,
                        notActive: true,
                    },
                    {
                        title: t("mainMenu:cashFlow"),
                        icon: "cash",
                        name: LANDING,
                        notActive: true,
                    },
                ];
                this._menuCache = {key: cacheKey, value: menuValue};
                return menuValue;
            }
            if (ocrPilot === 3) {
                const menuValue = [
                    {
                        title: t("mainMenu:documentManagement"),
                        icon: "uploading-documents",
                        children: [
                            {
                                title: t("mainMenu:uploadingDocuments"),
                                name: UPLOADING_DOCUMENTS,
                            },
                            {
                                title: t("mainMenu:archives"),
                                name: ARCHIVES,
                            },
                            {
                                title: t("mainMenu:GOT_ABSORBED"),
                                name: GOT_ABSORBED,
                            },
                            {
                                title: t("mainMenu:WAITING_ABSORBED"),
                                name: WAITING_ABSORBED,
                            },
                        ],
                    },
                ];
                this._menuCache = {key: cacheKey, value: menuValue};
                return menuValue;
            }
        }

        if (!isLight) {
            const menuValue = (IS_DEV)
                ? (this.props.globalParams.ocrPilot !== 2
                    ? [
                        {
                            title: t("mainMenu:overview"),
                            icon: "desktop",
                            name: OVERVIEW,
                        },
                        {
                            title: t("mainMenu:financialManagement"),
                            icon: "graph-up",
                            children: [
                                {
                                    title: t("mainMenu:bankAccount"),
                                    name: BANK_ACCOUNTS,
                                },
                                {
                                    title: t("mainMenu:creditCard"),
                                    name: CREDIT_CARD,
                                },
                                {
                                    title: t("mainMenu:checks"),
                                    name: CHECKS,
                                },
                                {
                                    title: t("mainMenu:slika"),
                                    name: SLIKA,
                                },
                                {
                                    title: t("mainMenu:mutavim"),
                                    name: MUTAVIM,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:cashFlow"),
                            icon: "cash",
                            children: [
                                {
                                    title: t("mainMenu:daily"),
                                    name: CASH_FLOW,
                                },
                                {
                                    title: t("mainMenu:bankMatch"),
                                    name: BANK_MATCH,
                                },
                                {
                                    title: t("mainMenu:cyclicTrans"),
                                    name: CYCLIC_TRANS,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:budget"),
                            icon: "bag",
                            name: BUDGET,
                            notActive: this.props.companyUi.budgetPopUpType &&
                                (this.props.companyUi.budgetPopUpType === 2 ||
                                    this.props.companyUi.budgetPopUpType === 3),
                        },
                        {
                            title: t("common:recommendation"),
                            icon: "RECOMMENDATION",
                            name: "RECOMMENDATION",
                        },
                        {
                            title: t("mainMenu:help"),
                            icon: "HELP",
                            name: HELP,
                        },
                        {
                            title: t("common:settings"),
                            icon: "gear",
                            name: SETTINGS,
                        },
                    ] :
                    [
                        {
                            title: t("mainMenu:overview"),
                            icon: "desktop",
                            name: OVERVIEW,
                        },
                        {
                            title: t("mainMenu:financialManagement"),
                            icon: "graph-up",
                            children: [
                                {
                                    title: t("mainMenu:bankAccount"),
                                    name: BANK_ACCOUNTS,
                                },
                                {
                                    title: t("mainMenu:creditCard"),
                                    name: CREDIT_CARD,
                                },
                                {
                                    title: t("mainMenu:checks"),
                                    name: CHECKS,
                                },
                                {
                                    title: t("mainMenu:slika"),
                                    name: SLIKA,
                                },
                                {
                                    title: t("mainMenu:mutavim"),
                                    name: MUTAVIM,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:cashFlow"),
                            icon: "cash",
                            children: [
                                {
                                    title: t("mainMenu:daily"),
                                    name: CASH_FLOW,
                                },
                                {
                                    title: t("mainMenu:bankMatch"),
                                    name: BANK_MATCH,
                                },
                                {
                                    title: t("mainMenu:cyclicTrans"),
                                    name: CYCLIC_TRANS,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:budget"),
                            icon: "bag",
                            name: BUDGET,
                            notActive: this.props.companyUi.budgetPopUpType &&
                                (this.props.companyUi.budgetPopUpType === 2 ||
                                    this.props.companyUi.budgetPopUpType === 3),
                        },
                        {
                            title: t("common:recommendation"),
                            icon: "RECOMMENDATION",
                            name: "RECOMMENDATION",
                        },
                        {
                            title: t("mainMenu:documentManagement"),
                            icon: "uploading-documents",
                            children: [
                                {
                                    title: t("mainMenu:uploadingDocuments"),
                                    name: UPLOADING_DOCUMENTS,
                                },
                                {
                                    title: t("mainMenu:archives"),
                                    name: ARCHIVES,
                                },
                                {
                                    title: t("mainMenu:GOT_ABSORBED"),
                                    name: GOT_ABSORBED,
                                },
                                {
                                    title: t("mainMenu:WAITING_ABSORBED"),
                                    name: WAITING_ABSORBED,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:help"),
                            icon: "HELP",
                            name: HELP,
                        },
                        {
                            title: t("common:settings"),
                            icon: "gear",
                            name: SETTINGS,
                        },
                    ])
                : (this.props.globalParams.ocrPilot !== 2
                    ? [
                        {
                            title: t("mainMenu:overview"),
                            icon: "desktop",
                            name: OVERVIEW,
                        },
                        {
                            title: t("mainMenu:financialManagement"),
                            icon: "graph-up",
                            children: [
                                {
                                    title: t("mainMenu:bankAccount"),
                                    name: BANK_ACCOUNTS,
                                },
                                {
                                    title: t("mainMenu:creditCard"),
                                    name: CREDIT_CARD,
                                },
                                {
                                    title: t("mainMenu:checks"),
                                    name: CHECKS,
                                },
                                {
                                    title: t("mainMenu:slika"),
                                    name: SLIKA,
                                },
                                {
                                    title: t("mainMenu:mutavim"),
                                    name: MUTAVIM,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:cashFlow"),
                            icon: "cash",
                            children: [
                                {
                                    title: t("mainMenu:daily"),
                                    name: CASH_FLOW,
                                },
                                {
                                    title: t("mainMenu:bankMatch"),
                                    name: BANK_MATCH,
                                },
                                {
                                    title: t("mainMenu:cyclicTrans"),
                                    name: CYCLIC_TRANS,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:budget"),
                            icon: "bag",
                            name: BUDGET,
                            notActive: this.props.companyUi.budgetPopUpType &&
                                (this.props.companyUi.budgetPopUpType === 2 ||
                                    this.props.companyUi.budgetPopUpType === 3),
                        },
                        {
                            title: t("common:recommendation"),
                            icon: "RECOMMENDATION",
                            name: "RECOMMENDATION",
                        },
                        {
                            title: t("mainMenu:help"),
                            icon: "HELP",
                            name: HELP,
                        },
                        {
                            title: t("common:settings"),
                            icon: "gear",
                            name: SETTINGS,
                        },
                    ]
                    : [
                        {
                            title: t("mainMenu:overview"),
                            icon: "desktop",
                            name: OVERVIEW,
                        },
                        {
                            title: t("mainMenu:financialManagement"),
                            icon: "graph-up",
                            children: [
                                {
                                    title: t("mainMenu:bankAccount"),
                                    name: BANK_ACCOUNTS,
                                },
                                {
                                    title: t("mainMenu:creditCard"),
                                    name: CREDIT_CARD,
                                },
                                {
                                    title: t("mainMenu:checks"),
                                    name: CHECKS,
                                },
                                {
                                    title: t("mainMenu:slika"),
                                    name: SLIKA,
                                },
                                {
                                    title: t("mainMenu:mutavim"),
                                    name: MUTAVIM,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:cashFlow"),
                            icon: "cash",
                            children: [
                                {
                                    title: t("mainMenu:daily"),
                                    name: CASH_FLOW,
                                },
                                {
                                    title: t("mainMenu:bankMatch"),
                                    name: BANK_MATCH,
                                },
                                {
                                    title: t("mainMenu:cyclicTrans"),
                                    name: CYCLIC_TRANS,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:budget"),
                            icon: "bag",
                            name: BUDGET,
                            notActive: this.props.companyUi.budgetPopUpType &&
                                (this.props.companyUi.budgetPopUpType === 2 ||
                                    this.props.companyUi.budgetPopUpType === 3),
                        },
                        {
                            title: t("common:recommendation"),
                            icon: "RECOMMENDATION",
                            name: "RECOMMENDATION",
                        },
                        {
                            title: t("mainMenu:documentManagement"),
                            icon: "uploading-documents",
                            children: [
                                {
                                    title: t("mainMenu:uploadingDocuments"),
                                    name: UPLOADING_DOCUMENTS,
                                },
                                {
                                    title: t("mainMenu:archives"),
                                    name: ARCHIVES,
                                },
                                {
                                    title: t("mainMenu:GOT_ABSORBED"),
                                    name: GOT_ABSORBED,
                                },
                                {
                                    title: t("mainMenu:WAITING_ABSORBED"),
                                    name: WAITING_ABSORBED,
                                },
                            ],
                        },
                        {
                            title: t("mainMenu:help"),
                            icon: "HELP",
                            name: HELP,
                        },
                        {
                            title: t("common:settings"),
                            icon: "gear",
                            name: SETTINGS,
                        },
                    ]);
            this._menuCache = {key: cacheKey, value: menuValue};
            return menuValue;
        } else {
            const menuValue = (this.props.globalParams.ocrPilot !== 2
                ? [
                    {
                        title: t("mainMenu:overview"),
                        icon: "desktop",
                        name: OVERVIEW,
                    },
                    {
                        icon: "graph-up",
                        title: t("mainMenu:bankAccount"),
                        name: BANK_ACCOUNTS,
                    },
                    {
                        icon: "credit-card-charge",
                        title: t("mainMenu:creditCard"),
                        name: CREDIT_CARD,
                    },
                    {
                        icon: "check",
                        title: t("mainMenu:checks"),
                        name: CHECKS,
                    },
                    {
                        icon: "enter-card-alt",
                        title: t("mainMenu:slika"),
                        name: SLIKA,
                    },
                    {
                        icon: "mutavimMenu",
                        title: t("mainMenu:mutavim"),
                        name: MUTAVIM,
                    },
                    {
                        title: t("mainMenu:budget"),
                        icon: "bag",
                        name: BUDGET,
                        notActive: this.props.companyUi.budgetPopUpType &&
                            (this.props.companyUi.budgetPopUpType === 2 ||
                                this.props.companyUi.budgetPopUpType === 3),
                    },
                    {
                        title: t("mainMenu:cashFlow"),
                        icon: "cash",
                        name: PACKAGES,
                        notActive: true,
                    },
                    {
                        title: t("common:recommendation"),
                        icon: "RECOMMENDATION",
                        name: PACKAGES,
                        notActive: true,
                    },
                    {
                        title: t("mainMenu:help"),
                        icon: "HELP",
                        name: HELP,
                    },
                    {
                        title: t("common:settings"),
                        icon: "gear",
                        name: SETTINGS,
                    },
                ]
                : [
                    {
                        title: t("mainMenu:overview"),
                        icon: "desktop",
                        name: OVERVIEW,
                    },
                    {
                        icon: "graph-up",
                        title: t("mainMenu:bankAccount"),
                        name: BANK_ACCOUNTS,
                    },
                    {
                        icon: "credit-card-charge",
                        title: t("mainMenu:creditCard"),
                        name: CREDIT_CARD,
                    },
                    {
                        icon: "check",
                        title: t("mainMenu:checks"),
                        name: CHECKS,
                    },
                    {
                        icon: "enter-card-alt",
                        title: t("mainMenu:slika"),
                        name: SLIKA,
                    },
                    {
                        icon: "mutavimMenu",
                        title: t("mainMenu:mutavim"),
                        name: MUTAVIM,
                    },
                    {
                        title: t("mainMenu:budget"),
                        icon: "bag",
                        name: BUDGET,
                        notActive: this.props.companyUi.budgetPopUpType &&
                            (this.props.companyUi.budgetPopUpType === 2 ||
                                this.props.companyUi.budgetPopUpType === 3),
                    },
                    {
                        title: t("mainMenu:cashFlow"),
                        icon: "cash",
                        name: PACKAGES,
                        notActive: true,
                    },
                    {
                        title: t("common:recommendation"),
                        icon: "RECOMMENDATION",
                        name: PACKAGES,
                        notActive: true,
                    },
                    {
                        title: t("mainMenu:documentManagement"),
                        icon: "uploading-documents",
                        children: [
                            {
                                title: t("mainMenu:uploadingDocuments"),
                                name: UPLOADING_DOCUMENTS,
                            },
                            {
                                title: t("mainMenu:archives"),
                                name: ARCHIVES,
                            },
                            {
                                title: t("mainMenu:GOT_ABSORBED"),
                                name: GOT_ABSORBED,
                            },
                            {
                                title: t("mainMenu:WAITING_ABSORBED"),
                                name: WAITING_ABSORBED,
                            },
                        ],
                    },
                    {
                        title: t("mainMenu:help"),
                        icon: "HELP",
                        name: HELP,
                    },
                    {
                        title: t("common:settings"),
                        icon: "gear",
                        name: SETTINGS,
                    },
                ]);
            this._menuCache = {key: cacheKey, value: menuValue};
            return menuValue;
        }
    }

    get currentCompany() {
        const {companies, currentCompanyId} = this.props;
        if (!companies || !companies.length) {
            return {};
        }
        return companies.find(c => c.companyId === currentCompanyId) || {};
    }

    getActiveRouteName = (state) => {
        const route = state.routes[state?.index || 0];
        if (route.state) {
            return this.getActiveRouteName(route.state);
        }
        return route.name;
    };

    getActiveRouteParams = (state) => {
        const route = state.routes[state?.index || 0];
        if (route.state) {
            return this.getActiveRouteParams(route.state);
        }
        return route.params;
    };

    syncCurrentCompanySideEffects(prevProps) {
        const {companies, dispatch, globalParams} = this.props;
        const routeName = this.getActiveRouteName(this.props.state);

        // Determine selected company
        const currentCompany = (companies && companies.length) ? this.currentCompany : {};

        // Prepare next globalParams immutably
        const nextGlobalParams = {...globalParams};

        // Always keep currentCompanySelected up to date
        const selectedCompanyForParams = currentCompany && currentCompany.agreementPopup
            ? {...currentCompany, METZALEM: this.computeOcrPilot(currentCompany)}
            : {...currentCompany};

        const prevSelected = globalParams && globalParams.currentCompanySelected ? globalParams.currentCompanySelected : {};
        const selectedChanged = (
            (prevSelected.companyId || null) !== (selectedCompanyForParams.companyId || null)
            || ((prevSelected.METZALEM ?? null) !== (selectedCompanyForParams.METZALEM ?? null))
        );

        if (selectedChanged) {
            nextGlobalParams.currentCompanySelected = selectedCompanyForParams;
        }
        let companyUiParams = {};

        if (routeName !== SIGNUP) {
            const computedPilot = this.computeOcrPilot(currentCompany);
            if (!globalParams.ocrPilot || globalParams.ocrPilot !== 3) {
                if ((globalParams.ocrPilot ?? null) !== (computedPilot ?? null)) {
                    nextGlobalParams.ocrPilot = computedPilot;
                }
            }

            if (currentCompany && Object.keys(currentCompany).length) {
                companyUiParams = {
                    biziboxTrialExpired: currentCompany.biziboxTrialExpired !== undefined && currentCompany.biziboxTrialExpired !== null
                        ? currentCompany.biziboxTrialExpired
                        : false,
                    trialBlocked: !!currentCompany.trialBlocked,
                    biziboxDowngradeDate: currentCompany.biziboxDowngradeDate !== null
                }
            } else {
                companyUiParams = {
                    budgetExpiredDays: false,
                    budgetPopUpType: false,
                    biziboxDowngradeDate: false,
                    biziboxTrialExpired: false,
                    trialBlocked: false,
                    oneAccount: null,
                }
                if (!globalParams.ocrPilot || globalParams.ocrPilot !== 3) {
                    if ((globalParams.ocrPilot ?? null) !== null) {
                        nextGlobalParams.ocrPilot = null;
                    }
                }
            }

            const computedLight = !!(currentCompany && currentCompany.biziboxType && currentCompany.biziboxType === "regular");

            // Only dispatch if value actually changed to avoid update loops
            if (!this.props.companyUi || this.props.companyUi.isLight !== computedLight) {
                this.props.dispatch(setCompanyUi({
                    ...this.props.companyUi,
                    isLight: computedLight
                }))
            }
        }

        // Dispatch only if something actually changed
        const needDispatch = (
            (nextGlobalParams.currentCompanySelected && selectedChanged)
            || (globalParams.ocrPilot !== nextGlobalParams.ocrPilot && nextGlobalParams.ocrPilot !== undefined)
        );
        if (needDispatch) {
            dispatch(setGlobalParams(nextGlobalParams));
            // Mirror into companyUi only if values changed to avoid loops
            const nextUi = {
                ...this.props.companyUi,
                ...companyUiParams,
                currentCompanySelected: nextGlobalParams.currentCompanySelected,
                ocrPilot: nextGlobalParams.ocrPilot,
                isLight: this.props.companyUi.isLight,
            };
            const prevUi = this.props.companyUi || {};
            const shallowChanged = (
                prevUi.ocrPilot !== nextUi.ocrPilot ||
                prevUi.isLight !== nextUi.isLight ||
                prevUi.budgetExpiredDays !== nextUi.budgetExpiredDays ||
                prevUi.budgetPopUpType !== nextUi.budgetPopUpType ||
                prevUi.biziboxTrialExpired !== nextUi.biziboxTrialExpired ||
                prevUi.trialBlocked !== nextUi.trialBlocked ||
                prevUi.biziboxDowngradeDate !== nextUi.biziboxDowngradeDate ||
                prevUi.oneAccount !== nextUi.oneAccount ||
                ((prevUi.currentCompanySelected && prevUi.currentCompanySelected.companyId) !== (nextUi.currentCompanySelected && nextUi.currentCompanySelected.companyId))
            );
            if (shallowChanged) {
                dispatch(setCompanyUi(nextUi));
            }
        }
    }

    computeOcrPilot(company) {
        if (!company || !company.privs) return null;
        const hasMetzalem = company.privs.includes("METZALEM");
        const hasKsafim = company.privs.includes("KSAFIM");
        if (hasMetzalem && !hasKsafim) return 1;
        if (hasMetzalem && hasKsafim) return 2;
        return null;
    }

    handleChangeCompany = (companyId, moveToMessages) => {
        const {dispatch, navigation} = this.props;
        this.setState({
            changeCompany: true,
            showOneAccount: null,
            currentOpenMenuIndex: 0,
        });
        AsyncStorage.removeItem("closeSlideBudget");
        const routeName = this.getActiveRouteName(this.props.state);
        dispatch(selectCompany(companyId, routeName))
            .then(() => {
                this.setState({
                    changeCompany: false,
                });
                return dispatch(getAccounts());
            })
            .then(() => {
                navigation.dispatch(DrawerActions.closeDrawer());
                if (moveToMessages === true) {
                    goToAndReset(navigation, "MESSAGES");
                } else {
                    goToAndReset(navigation, (this.props.globalParams.ocrPilot === 1 || this.props.globalParams.ocrPilot === 3) ? UPLOADING_DOCUMENTS : OVERVIEW, {
                        timeoutAcc: true,
                    });
                }
            });
    };

    handleChangeCompanyIOS = (buttonIndex) => {
        const {companies} = this.props;
        if (buttonIndex === 0) {
            return;
        }
        this.handleChangeCompany(companies[buttonIndex - 1].companyId);
    };

    handleLogout = () => {
        const {dispatch, navigation} = this.props;
        navigation.dispatch(DrawerActions.closeDrawer());
        dispatch(setGlobalParams({
            ...this.props.globalParams,
            ocrPilot: null,
        }));
        dispatch(logout());
    };

    handleLinkPress = (screenName, idx) => {
        if (!screenName) {
            return;
        }

        if (this.props.globalParams && this.props.globalParams.ocrPilot && this.props.globalParams.ocrPilot === 2) {
            if (
                screenName === "UPLOADING_DOCUMENTS"
                ||
                screenName === "ARCHIVES"
                ||
                screenName === "GOT_ABSORBED"
                ||
                screenName === "WAITING_ABSORBED"
            ) {
                this.setState({
                    showModalAgreementOcrPilot2: true,
                });
            }
        }
        if (this.props.globalParams && this.props.globalParams.currentCompanySelected && this.props.globalParams.currentCompanySelected.METZALEM && this.props.globalParams.currentCompanySelected.METZALEM === 2) {
            if (
                screenName === "UPLOADING_DOCUMENTS"
                ||
                screenName === "ARCHIVES"
                ||
                screenName === "GOT_ABSORBED"
                ||
                screenName === "WAITING_ABSORBED"
            ) {
                this.setState({
                    showModalAgreementMETZALEM2: true,
                });
            }
        }

        goTo(this.props.navigation, screenName);
        if (idx !== undefined) {
            this.getToggleHandler(idx)();
        }
        this.props.navigation.dispatch(DrawerActions.closeDrawer());
    };


    handleCloseDrawer = () => this.props.navigation.dispatch(DrawerActions.closeDrawer());

    handleOpenIOSActionSheet = () => {
        const {companies} = this.props;
        if (!IS_IOS) {
            return;
        }

        ActionSheetIOS.showActionSheetWithOptions({
            options: ["Cancel", ...companies.map(c => c.companyName)],
            cancelButtonIndex: 0,
        }, this.handleChangeCompanyIOS);
    };

    maybeSetOcrPilot(prevProps) {
        const {user, token, globalParams, dispatch} = this.props;
        const hasUser = !!user && Object.keys(user).length > 0;
        const userChanged = !!prevProps && prevProps.user !== user;
        const tokensStable = !!prevProps && !!prevProps.token && !!token;
        if (hasUser && userChanged && tokensStable && user.accountantJobTitle && globalParams && globalParams.ocrPilot !== 3) {
            dispatch(setGlobalParams({
                ...globalParams,
                ocrPilot: 3,
            }));
        }
    }

    componentDidUpdate(prevProps) {
        const {navigation, token, user, companies, dispatch} = this.props;
        this.maybeSetOcrPilot(prevProps);
        // this.syncCurrentCompanySideEffects(prevProps);

        if (this.props.companyUi.trialBlockedPopup && !prevProps.companyUi.trialBlockedPopup) {
            this.setState({
                showtrialBlocked: true,
                showLastRowPopup: false,
            });
        }
        if (this.props.companyUi.badgetPopup && !prevProps.companyUi.badgetPopup) {
            this.setState({
                badgetPopup: true,
            });
        }
        if (this.props.companyUi.oneAccount !== undefined &&
            this.props.companyUi.oneAccount !== null &&
            this.state.showOneAccount === null &&
            (prevProps.companyUi.oneAccount !== this.props.companyUi.oneAccount)) {
            this.setState({
                showOneAccount: true,
            });
        }
        const params = this.getActiveRouteParams(this.props.state);
        if (this.props && this.props.companies && this.props.companies.length &&
            params && params.openTarya) {
            const params_openTarya = params.openTarya;
            const params_next = this.getActiveRouteParams(this.props.state);
            const params2 = params_next.openTarya;
            if (params_openTarya !== params2 && params2 !== undefined) {
                const companiesList = this.props.companies.filter((company) => {
                    const isAdmin = company.privs.some(
                        (item) => item === "COMPANYSUPERADMIN" || item === "COMPANYADMIN");
                    if (isAdmin) {
                        return company;
                    }
                });
                if (companiesList.length) {
                    this.setState({
                        companiesList,
                    });
                }
            }
        }

        if (prevProps.token && !this.props.token) {
            goToAndReset(navigation, LOGIN);
            // goTo(navigation, 'CAMERA')
        }

        if (prevProps.token && this.props.token &&
            (prevProps.currentCompanyId !== this.props.currentCompanyId)) {

            this.props.dispatch(setAlerts({
                ...this.props.alerts,
                showAlert: true,
                showPopUp: true
            }))
            if (this.props.companies && this.props.companies.length) {
                const currentCompany = this.props.companies.find(
                    c => c.companyId === this.props.currentCompanyId) || {};
                if (currentCompany && currentCompany.popupAlert) {
                    this.props.dispatch(setAlerts({
                        ...this.props.alerts,
                        showAlertPopupCompany: currentCompany.popupAlert,
                    }))
                }
            }
        }

        // prevent repeated side-effects here that can cause loops
        if (
            this.props.user &&
            Object.getOwnPropertyNames(this.props.user).length &&
            prevProps.token &&
            this.props.token &&
            this.props.mutavimPopupTimes < 3 &&
            this.props.user !== prevProps.user
        ) {
            this.props.dispatch(setAlerts({
                ...this.props.alerts,
                showMutavimSheet: true
            }))
            this.props.dispatch(
                setMutavimScreenBottomSheetTimes(this.props.mutavimPopupTimes + 1)
            );
        }

        if (
            this.props.user &&
            Object.getOwnPropertyNames(this.props.user).length &&
            this.props.companies.length &&
            (this.props.user !== prevProps.user || this.props.companies !== prevProps.companies)
        ) {
            if (this.props.user.taryePopup === true) {
                if (this.props.taryePopupTimes < 3) {
                    this.props.dispatch(setTaryePopupTimes(this.props.taryePopupTimes + 1));
                    const companiesList = this.props.companies.filter((company) => {
                        const isAdmin = company.privs.some(
                            (item) => item === "COMPANYSUPERADMIN" || item === "COMPANYADMIN");
                        if (isAdmin) {
                            return company;
                        }
                    });
                    if (companiesList.length && companiesList.length !== this.state.companiesList.length) {
                        this.setState({companiesList});
                    }
                } else {
                    if (this.state.companiesList.length) {
                        this.setState({companiesList: []});
                    }
                    hideTaryaPopupApi.post({
                        body: {
                            "vanish": false,
                        },
                    });
                }
            } else {
                if (this.state.companiesList.length) {
                    this.setState({companiesList: []});
                }
            }
        }
        const routeName = this.getActiveRouteName(this.props.state);
        if (this.state.routeName !== routeName) {
            this.setState({routeName: routeName});
            if (routeName !== 'MAIN') {
                const menu = this.menu;
                const idx = this.findParentIndexByName(menu, routeName);
                // console.log('prevPropsnavvvvv', routeName, this.state.currentOpenMenuIndex, idx)
                if (this.state.currentOpenMenuIndex !== idx) {
                    this.setState({currentOpenMenuIndex: idx});
                }
            }
        }
    }

    _handleAppStateChange = (nextAppState) => {
        const {currentCompanyId, dispatch} = this.props;

        // console.log("shouldHandleBackground.current",
        //     USER_SCREENS.shouldHandleBackground);
        if (
            this.state.appState.match(/inactive|background/) &&
            nextAppState === "active" &&
            USER_SCREENS.shouldHandleBackground
        ) {
            this.alertPresent = false;
            this.getAppstoreAppVersionFun();
        }

        if (nextAppState === "active" || nextAppState === "background") {
            this.props.dispatch(setAlerts({
                ...this.props.alerts,
                showAlertActivated: true,
                showMutavimSheet: true,
            }))
        }
        if (this.props.token && nextAppState === "active") {
            usersActivityApi.post({
                body: {

                    "systemName": DeviceInfo.getSystemName(),

                    "systemVersion": DeviceInfo.getSystemVersion(),

                    "version": DeviceInfo.getVersion(),

                    "brand": DeviceInfo.getBrand(),

                    "model": DeviceInfo.getModel(),

                    "timezone": RNLocalize.getTimeZone(),
                },
            });
            if (this.props.mutavimPopupTimes < 3) {
                this.props.dispatch(setAlerts({
                    ...this.props.alerts,
                    showMutavimSheet: true,
                }))
                this.props.dispatch(
                    setMutavimScreenBottomSheetTimes(this.props.mutavimPopupTimes + 1));
            }
            const routeName = this.getActiveRouteName(this.props.state);
            Promise.all([
                dispatch(getCompanies()),
            ])
                .then(() => dispatch(selectCompany(currentCompanyId || null, routeName)))
                .then(() => dispatch(getAccounts()))
                .then(() => {
                    if (this.currentCompany && this.currentCompany.popupAlert) {
                        this.props.dispatch(setAlerts({
                            ...this.props.alerts,
                            showAlertPopupCompany: this.currentCompany.popupAlert,
                        }))
                    }
                    if (this.props.user &&
                        Object.getOwnPropertyNames(this.props.user).length &&
                        this.props.companies && this.props.companies.length) {
                        if (this.props.user.taryePopup === true) {
                            if (this.props.taryePopupTimes < 3) {
                                this.props.dispatch(
                                    setTaryePopupTimes(this.props.taryePopupTimes + 1));
                                const companiesList = this.props.companies.filter((company) => {
                                    const isAdmin = company.privs.some(
                                        (item) => item === "COMPANYSUPERADMIN" || item ===
                                            "COMPANYADMIN");
                                    if (isAdmin) {
                                        return company;
                                    }
                                });
                                if (companiesList.length && companiesList.length !== this.state.companiesList.length) {
                                    this.setState({
                                        companiesList,
                                    });
                                }
                            } else {
                                this.setState({
                                    companiesList: [],
                                });
                                hideTaryaPopupApi.post({
                                    body: {
                                        "vanish": false,
                                    },
                                });
                            }
                        } else {
                            this.setState({
                                companiesList: [],
                            });
                        }
                    }
                })
                .catch(() => {

                });
        }

        this.setState({appState: nextAppState});

        if (nextAppState === "active") {
            // //console.log('-----------   active')
            // //console.log(AppTimezone.moment().diff(this.state.appStateBgTime, 'minutes'))
            if (this.state.appStateBgTime && AppTimezone.moment().diff(this.state.appStateBgTime, "minutes") >= 15) {
                this.setState({isReady: true});
                const routeName = this.getActiveRouteName(this.props.state);
                goToAndReset(this.props.navigation, routeName);
            }
        }
        if (nextAppState === "background") {
            // //console.log('-----------   background')
            this.setState({appStateBgTime: AppTimezone.moment().valueOf()});
            // //console.log(this.state.appStateBgTime)
        }
    };

    componentWillUnmount() {
        if (this._timeouts && this._timeouts.length) { this._timeouts.forEach(clearTimeout); this._timeouts = []; }

        if (this.linkingSubscription && this.linkingSubscription.remove) {
            this.linkingSubscription.remove()
        }
        if (this.appStateSubscription && this.appStateSubscription.remove) {
            this.appStateSubscription.remove()
        }
        // this.messageListener()
        // if(this.notificationListener){
        //   this.notificationListener()
        // }
        // if(this.notificationDisplayedListener){
        //   this.notificationDisplayedListener()
        // }
    }

    isNewerVersion(oldVer, newVer) {
        const oldParts = oldVer.split(".");
        const newParts = newVer.split(".");
        for (let i = 0; i < newParts.length; i++) {
            const a = parseInt(newParts[i], 10) || 0;
            const b = parseInt(oldParts[i], 10) || 0;
            if (a > b) {
                return true;
            }
            if (a < b) {
                return false;
            }
        }
        return false;
    }

    getAppstoreAppVersionFun() {
        if (this.props.token && !this.alertPresent && !this.state.alertState && !IS_DEV) {
            this.alertPresent = true;
            getVersionApi.get()
                .then(latestVersion => {
                    if (this.props.user.changePasswordRequired !== 1 &&
                        this.props.user.changePasswordRequired !== true &&
                        this.isNewerVersion(VERSION, latestVersion[IS_IOS ? "buIosVerNum" : "buAndroidVerNum"])) {
                        this.setState({alertState: true});
                    }
                    // console.log('latestVersion------', latestVersion)
                });
        }
    }

    openURL = () => {
        this.alertPresent = false;
        if (IS_IOS) {
            Linking.openURL(
                "https://itunes.apple.com/us/app/bizibox-ui/id1448852782?l=iw&ls=1&mt=8");
        } else {
            Linking.openURL(
                "https://play.google.com/store/apps/details?id=com.biziboxapp");
        }
    };

    closeModalDownload = () => {
        this.setState({alertState: false});
    };

    handleCloseCompaniesList = () => {
        if (this.state.dontShowAgain) {
            hideTaryaPopupApi.post({
                body: {
                    "vanish": true,
                },
            });
        }
        this._setTimeout(() => {
            this.setState({
                companiesList: [],
                companyIdSelected: null,
            });
        }, 50);
    };

    componentDidMount() {
        this.props.dispatch(setAlerts({
            ...this.props.alerts,
            showAlertPopupCompany: false,
            showAlertActivated: true,
        }))
        this.getAppstoreAppVersionFun();
        USER_SCREENS.shouldHandleBackground = true;
        // this.syncCurrentCompanySideEffects();
        this.linkingSubscription = Linking.addEventListener("url", this.handleOpenURL);
        this.appStateSubscription = AppState.addEventListener("change", this._handleAppStateChange);
        const app = getApp();
        const msg = getMessaging(app);
        hasPermission(msg)
            .then(enabled => {
                console.log("hasPermission---------", enabled);
                if (enabled === AuthorizationStatus.AUTHORIZED) {
                    this.createNotificationListeners(msg);
                } else {
                    if (this.props.token && !IS_DEV) {
                        notificationsIfHasPermissionButtonAlert();
                    }
                }
            });
        Linking.getInitialURL()
            .then((url) => {
                if (url) {
                    this.navigate(url);
                }
            })
            .catch(() => {

            });


        AsyncStorage.getItem("hide_showModalAgreement").then((value) => {
            if (!value) {
                this.setState({
                    showModalAgreement: 1,
                });
            }
        });
    }


    createNotificationListeners(msg) {
        const {navigation} = this.props;

        this.notificationDisplayedListener = onNotificationOpenedApp(msg, remoteMessage => {
            console.log(
                "Notification caused app to open from background state:",
                remoteMessage.notification,
            );
            const {data} = remoteMessage.notification;
            // showAlert(body, JSON.stringify(data))
            if (data && data.messageId) {
                this._setTimeout(() => {
                    goTo(navigation, "MESSAGES", {
                        messageId: data.messageId,
                    });
                }, 4000);
            }
            if (data && data.companyId) {
                this._setTimeout(() => {
                    this.handleChangeCompany(data.companyId, true);
                }, 4000);
            }
        });

        /*
                * Triggered when a particular notification has been received in foreground
                * */
        this.notificationListener = getInitialNotification(msg)
            .then(remoteMessage => {
                if (remoteMessage) {
                    // App was opened by a notification
                    // Get the action triggered by the notification being opened
                    //   const action = notificationOpen.action
                    // Get information about the notification that was opened
                    const {data} = remoteMessage.notification;
                    // showAlert(body, JSON.stringify(data))
                    if (data && data.messageId) {
                        this._setTimeout(() => {
                            goTo(navigation, "MESSAGES", {
                                messageId: data.messageId,
                            });
                        }, 4000);
                    }
                    if (data && data.companyId) {
                        this._setTimeout(() => {
                            this.handleChangeCompany(data.companyId, true);
                        }, 4000);
                    }
                }
            });

        /*
                * Triggered for data only payload in foreground
                * */
        this.messageListener = onMessage(msg, () => {
            // process data message
            // console.log('---message---', JSON.stringify(message))
        });
    }

    navigate = (url) => {
        const navigation = this.props.navigation;
        let route = url.replace(/.*?:\/\//g, "");
        Linking.canOpenURL(url).then((supported) => {
            if (supported) {
                this._setTimeout(() => {
                    if (route.includes("activation")) {
                        const uuid = route.split("uuid=")[1];
                        if (uuid) {
                            activateUserApi.post({
                                body: {
                                    "uuid": uuid,
                                },
                            }).then(() => {
                                Toast.show("המייל אומת בהצלחה!", Toast.durations.SHORT, Toast.positions.TOP, {
                                    backgroundColor: colors.green15,
                                    width: 400,
                                    height: 50,
                                    fontSize: sp(14),
                                    lineHeight: 50,
                                    textAlign: "center",
                                    color: "#ffffff",
                                    fontFamily: fonts.regular,
                                    borderRadius: 15,
                                    yOffset: 0,
                                    lines: 4,
                                });
                                // console.log('המייל אומת בהצלחה!')
                            })
                                .catch(() => {
                                    Toast.show("המייל לא אומת!", Toast.durations.SHORT, Toast.positions.TOP, {
                                        backgroundColor: colors.red7,
                                        width: 400,
                                        height: 50,
                                        fontSize: sp(14),
                                        lineHeight: 50,
                                        textAlign: "center",
                                        fontFamily: fonts.regular,
                                        color: "#ffffff",
                                        borderRadius: 15,
                                        yOffset: 0,
                                        lines: 4,
                                    });
                                    // console.log('המייל לא אומת!')
                                });
                        }
                    }
                    if (route.includes("biziboxType")) {
                        const biziboxType = route.split("biziboxType=")[1];
                        if (biziboxType) {
                            const computedLight = !!(biziboxType === "regular");
                            if (!this.props.companyUi || this.props.companyUi.isLight !== computedLight) {
                                this.props.dispatch(setCompanyUi({
                                    ...this.props.companyUi,
                                    isLight: computedLight
                                }))
                            }
                            if (!IS_IOS) {
                                goTo(navigation, SIGNUP);
                            }
                        }
                    } else if (route.includes(
                        "financialManagement/bankAccount/details")) {
                        goTo(navigation, "BANK_ACCOUNTS");
                    } else if (route.includes("cash-flow/daily/aggregate") ||
                        route.includes("cash-flow/daily/details/aggregate")) {
                        goTo(navigation, "CASH_FLOW", {
                            moveToAggregate: true,
                        });
                    } else if (route.includes("cash-flow/daily/details")) {
                        goTo(navigation, "CASH_FLOW");
                    } else if (route.includes("settings/bankAccounts")) {
                        goTo(navigation, "SETTINGS", {
                            paramsLinkAddCard: {
                                addCard: BANK_ACCOUNTS_TAB,
                            },
                        });
                    } else if (route.includes("settings/creditCard")) {
                        goTo(navigation, "SETTINGS", {
                            paramsLinkAddCard: {
                                addCard: CREDIT_CARDS_TAB,
                            },
                        });
                    }
                }, 2000);
                // console.log(route)
            }
        });
    };

    handleOpenURL = (event) => {
        this.navigate(event.url);
    };

    handleToggleStatus = (i) => () => {
        this.setState({
            companyIdSelected: i,
        });
    };
    dontShowAgain = () => {
        this.setState({ dontShowAgain: !this.state.dontShowAgain });
    };

    createApiToken = () => {
        if (this.state.companyIdSelected !== null) {
            createApiTokenApi.post({
                body: {
                    "companyAccountIds": null,
                    "companyId": this.state.companyIdSelected,
                    "targetUserId": "16f8acbf-c11d-045b-e053-650aa8c09c49",
                },
            })
                .then(res => {
                    try {
                        Linking.canOpenURL(res)
                            .then(s => {
                                if (s) {
                                    Linking.openURL(res);
                                }
                            });
                    } catch (e) {
                    }
                    hideTaryaPopupApi.post({
                        body: {
                            "vanish": this.state.dontShowAgain,
                        },
                    });
                    this._setTimeout(() => {
                        this.setState({
                            companiesList: [],
                            companyIdSelected: null,
                        });
                    }, 50);
                })
                .catch(() => {
                });
        }
    };
    animatedTimeBiziboxTrialExpired = () => {
        this.props.dispatch(setCompanyUi({
            ...this.props.companyUi,
            trialBlockedPopup: false
        }))
        this.setState({
            showLastRowPopup: false,
            showtrialBlocked: false,
        });
    };
    closeBadgetPopup = () => {
        this.props.dispatch(setCompanyUi({
            ...this.props.companyUi,
            badgetPopup: false
        }))
        this.setState({
            badgetPopup: false,
        });
    };

    approveUpgrade = () => {
        const {currentCompanyId, dispatch} = this.props;
        const thisCompany = (!this.props.companies || !this.props.companies.length)
            ? {}
            : (this.props.companies.find(c => c.companyId === currentCompanyId)
                ? this.props.companies.find(c => c.companyId === currentCompanyId)
                : {});
        const showLastRowPopup = thisCompany.billingAccountId !==
            "00000000-0000-0000-0000-000000000000";
        if (this.state.showtrialBlocked && this.props.companyUi.trialBlockedPopup &&
            thisCompany.billingAccountId === "00000000-0000-0000-0000-000000000000") {
            this.animatedTimeBiziboxTrialExpired();
            goToAndReset(this.props.navigation, "SETTINGS", {
                paramsLinkAddCard: {
                    addCard: PAYMENTS_TO_BIZIBOX_TAB,
                },
            });
        } else {
            this.setState({
                showLastRowPopup: true,
            });
            const routeName = this.getActiveRouteName(this.props.state);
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
                            .then(() => dispatch(selectCompany(currentCompanyId, routeName)))
                            .then(() => dispatch(getAccounts()))
                            .then(() => {
                                this.animatedTimeBiziboxTrialExpired();
                                const thisComp = (!this.props.companies ||
                                    !this.props.companies.length)
                                    ? {}
                                    : (this.props.companies.find(
                                        c => c.companyId === this.props.currentCompanyId)
                                        ? this.props.companies.find(
                                            c => c.companyId === this.props.currentCompanyId)
                                        : {});
                                const billingAccountId = thisComp.billingAccountId ===
                                    "00000000-0000-0000-0000-000000000000";
                                if (billingAccountId) {
                                    goToAndReset(this.props.navigation, "SETTINGS", {
                                        paramsLinkAddCard: {
                                            addCard: PAYMENTS_TO_BIZIBOX_TAB,
                                        },
                                    });
                                }
                            })
                            .catch(() => {

                            });
                    } else {
                        this.animatedTimeBiziboxTrialExpired();
                    }
                })
                .catch(() => {
                });
        }
    };

    animatedTimeOneAccount = () => {
        this.props.dispatch(setCompanyUi({
            ...this.props.companyUi,
            oneAccount: null
        }))
        this.setState({
            showOneAccount: false,
        });

        oneAccountPopUpApi.post({
            body: {
                "uuid": this.props.currentCompanyId,
            },
        });
    };
    closeModalAgreement = () => {
        AsyncStorage.setItem("hide_showModalAgreement", "true").then(() => {

        });
        this.setState({
            showModalAgreement: false,
        });
    };
    updateAgreementConfirmation = (appAgreementConfirmation, sendMarketingInformation, agreementClicked) => {
        updateAgreementConfirmationApi.post({
            body: {
                "appAgreementConfirmation": appAgreementConfirmation ? appAgreementConfirmation : null,
                "sendMarketingInformation": sendMarketingInformation ? sendMarketingInformation : null,
                "agreementClicked": agreementClicked,
            },
        })
            .then(() => {

            });
    };

    updateAgreementCompaniesConfirmation = (appAgreementConfirmation, sendMarketingInformation, agreementClicked) => {
        updateAgreementCompaniesConfirmationApi.post({
            body: {
                "appAgreementConfirmation": appAgreementConfirmation ? appAgreementConfirmation : null,
                "sendMarketingInformation": sendMarketingInformation ? sendMarketingInformation : null,
                "agreementClicked": agreementClicked,
            },
        })
            .then(() => {

            });
    };

    backToAgreement = () => {
        this.setState({
            backTo6: false,
            showModalAgreement: (this.state.showModalAgreement === 2 || this.state.showModalAgreement === 8) ? 1 : (this.state.backTo6 ? 6 : 2),
        });
    };

    render() {
        const {
            currentOpenMenuIndex,
            alertState,
            companiesList,
            companyIdSelected,
            dontShowAgain,
            showLastRowPopup,
            showtrialBlocked,
            changeCompany,
            badgetPopup,
            showOneAccount,
            showModalAgreement,
            showModalAgreementOcrPilot2,
            showModalAgreementMETZALEM2,
        } = this.state;
        const {
            isRtl,
            token,
            user,
            companies,
            currentCompanyId,
            t,
            navigation,
            route,
            state,
            dispatch,
            globalParams,
        } = this.props;
        if (!token) {
            return null;
        }
        const currentCompany = this.currentCompany;
        const menu = this.menu;

        // console.log('globalParams.currentCompanySelected.METZALEM: ', globalParams.currentCompanySelected.METZALEM)

        return (
            <SafeAreaView
                edges={["left", "right", "bottom", "top"]}
                style={styles.container}>

                <Image
                    style={__inlineStyles.s1r4vsgb}
                    source={require("../../../assets/menu-bg.png")}
                />

                <TouchableOpacity
                    style={cs(isRtl, styles.closeDrawer, styles.closeDrawerRtl)}
                    hitSlop={{
                        top: 20,
                        bottom: 20,
                        left: 20,
                        right: 20,
                    }}
                    onPress={this.handleCloseDrawer}
                >
                    <CustomIcon name="times" size={14} color={colors.blue5}/>
                </TouchableOpacity>

                <View style={styles.headerWrapper}>
                    {(companies.length > 0) ? (
                        <View style={styles.pickerWrapper}>
                            {(companies.length === 1) && (
                                <View style={cs(isRtl, styles.pickerTitleWrapper,
                                    styles.pickerTitleWrapperRtl)}>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        style={styles.pickerTitle}>{currentCompany.companyName}</Text>
                                </View>
                            )}
                            {(companies.length > 1) && (
                                <TouchableOpacity
                                    onPress={this.handleOpenIOSActionSheet}
                                    style={cs(isRtl, styles.pickerTitleWrapper,
                                        styles.pickerTitleWrapperRtl)}
                                >
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        style={styles.pickerTitle}>{currentCompany.companyName}</Text>
                                    <Icon name="chevron-down" type="material-community" size={22} color={colors.blue3}/>
                                </TouchableOpacity>
                            )}
                            {!IS_IOS && (
                                <Picker
                                    selectedValue={currentCompanyId}
                                    style={styles.picker}
                                    onValueChange={this.handleChangeCompany}
                                >
                                    {companies.map(
                                        c => <Picker.Item key={c.companyId} label={c.companyName}
                                                          value={c.companyId}/>)}
                                </Picker>
                            )}
                        </View>
                    ) : null}
                </View>

                <ScrollView>
                    {menu.map((item, i) => (
                        <DropdownPanel
                            changeCompany={changeCompany}
                            navigation={navigation}
                            state={state}
                            route={route}
                            key={item.title}
                            isRtl={isRtl}
                            index={i}
                            isOpen={i === currentOpenMenuIndex}
                            isFirst={i === 0}
                            isLast={i >= menu.length - 1}
                            title={item.title}
                            icon={item.icon}
                            notActive={!!((item.notActive !== undefined &&
                                item.notActive === true))}
                            items={item.children}
                            name={item.name}
                            onMenuToggle={this.getToggleHandler(i)}
                            onLinkPress={this.handleLinkPress}
                        />
                    ))}
                </ScrollView>
                <View
                    style={cs(isRtl, styles.footerWrapper, styles.footerWrapperRtl)}>
                    <Divider style={cs(isRtl, styles.divider, styles.dividerRtl)}/>

                    <View style={cs(isRtl, styles.footerInner, styles.footerInnerRtl)}>
                        <View style={cs(isRtl, styles.footerMenuWrapper,
                            styles.footerMenuWrapperRtl)}>
                            <TouchableOpacity
                                style={cs(isRtl,
                                    [styles.menuItemWrapper, styles.footerMenuItem],
                                    commonStyles.rowReverse)}
                                onPress={this.handleLogout}
                                hitSlop={{
                                    top: 20,
                                    bottom: 20,
                                    left: 20,
                                    right: 20,
                                }}
                            >
                                <CustomIcon name="power-off" size={18} color={colors.blue3}/>
                                <Text style={cs(isRtl, styles.logoutBtnText,
                                    styles.logoutBtnTextRtl)}>
                                    {t("common:label:logout")}
                                </Text>
                            </TouchableOpacity>

                            <Text style={cs(isRtl, styles.userName,
                                styles.userNameRtl)}>{user.userName}</Text>
                        </View>

                        {/* <Image style={styles.avatar} source={require('../../../assets/avatar.png')} /> */}
                    </View>
                </View>

                {(companiesList && companiesList.length > 0) && (
                    <ModalWrap
                        animationType="slide"
                        visible={true}
                        onRequestClose={() => {
                            // //console.log('Modal has been closed.')
                        }}>
                        <View style={__inlineStyles.sarjntl}>

                            <TouchableOpacity style={__inlineStyles.s70966u} onPress={this.handleCloseCompaniesList}/>

                            <View style={__inlineStyles.sg6tyye}>
                                <View style={{}}>
                                    <Text style={{
                                        color: "#022258",
                                        fontSize: sp(22.5),
                                        fontFamily: fonts.bold,
                                        textAlign: "center",
                                        marginBottom: 15,
                                        marginTop: 22.5,
                                    }}>
                                        {"במיוחד בשבילכם"}
                                    </Text>
                                    <Text style={{
                                        color: "#022258",
                                        fontSize: sp(17),
                                        fontFamily: fonts.semiBold,
                                        textAlign: "center",
                                        marginBottom: 15,
                                    }}>
                                        {"האם אתם מעוניינים לקבל מסגרת אשראי חוץ בנקאית?"}
                                    </Text>
                                    <Text style={{
                                        marginRight: 20,
                                        color: "#022258",
                                        fontSize: sp(16),
                                        fontFamily: fonts.regular,
                                        textAlign: "right",
                                    }}>
                                        {"בחרו את החברה עבורה תרצו לקבל מסגרת"}
                                    </Text>
                                </View>
                                <View style={__inlineStyles.s1hcxob8}>
                                    <ScrollView
                                        keyboardShouldPersistTaps="always"
                                        style={__inlineStyles.sxiz9cz}
                                        contentContainerStyle={{
                                            marginHorizontal: 15,
                                            marginTop: 10,
                                        }}
                                    >
                                        {companiesList.length > 0 && companiesList.map((f, i) => {
                                            return (
                                                <View key={i.toString()}
                                                      style={__inlineStyles.s1kixr76}>

                                                    <CheckBox
                                                        containerStyle={{
                                                            backgroundColor: "transparent",
                                                            // left: 0,
                                                            margin: 0,
                                                            padding: 0,
                                                            borderWidth: 0,
                                                            lineHeight: 22,
                                                            height: 22,
                                                            // right: 0,
                                                            // width: '100%',
                                                            // alignSelf: 'center',
                                                            // alignItems: 'center',
                                                            // alignContent: 'center',
                                                            // justifyContent: 'center',
                                                        }}
                                                        textStyle={{
                                                            fontSize: sp(16),
                                                            lineHeight: 22,
                                                            color: "#022258",
                                                            fontWeight: "normal",
                                                            textAlign: "right",
                                                            fontFamily: fonts.regular,
                                                            // right: 0,
                                                            // left: 0,
                                                            // justifyContent: 'space-between',
                                                            // width: '87%',
                                                            margin: 0,
                                                            padding: 0,
                                                        }}
                                                        fontFamily={fonts.regular}
                                                        size={22}
                                                        right
                                                        checkedColor="#022258"
                                                        uncheckedColor="#022258"
                                                        title={f.companyName}
                                                        iconRight
                                                        checked={companyIdSelected === f.companyId}
                                                        iconType="material-community"
                                                        checkedIcon="radiobox-marked"
                                                        uncheckedIcon="radiobox-blank"
                                                        onPress={this.handleToggleStatus(f.companyId)}
                                                    />
                                                </View>
                                            );
                                        })}
                                    </ScrollView>
                                </View>
                                <TouchableOpacity
                                    style={__inlineStyles.sghjeq0}
                                    onPress={this.createApiToken}
                                    activeOpacity={(companyIdSelected !== null) ? 0.2 : 1}>
                                    <View style={{
                                        height: 32.5,
                                        width: 215,
                                        opacity: companyIdSelected === null ? 0.6 : 1,
                                        backgroundColor: "#022258",
                                        borderRadius: 5,
                                        flexDirection: "row-reverse",
                                        alignSelf: "center",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        alignContent: "center",
                                    }}>
                                        <Text style={{
                                            color: "#ffffff",
                                            fontSize: sp(17),
                                            textAlign: "center",
                                            fontFamily: fonts.regular,
                                        }}>
                                            לפרטים נוספים
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={__inlineStyles.ske9rkt}
                                    onPress={this.dontShowAgain}>
                                    <View style={__inlineStyles.sg4ybdb}>
                                        <CustomIcon name={"ok"} size={16}
                                                    color={!dontShowAgain
                                                        ? "#dddddd"
                                                        : "#0addc1"}/>
                                        <View style={__inlineStyles.s1eddsxr}/>
                                        <Text style={{
                                            color: "#022258",
                                            fontSize: sp(14),
                                            lineHeight: 20,
                                            fontFamily: fonts.regular,
                                            textAlign: "right",
                                        }}>
                                            אל תציג שוב
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={__inlineStyles.s6spbuf}>
                                    <View style={__inlineStyles.s1dkvhay}>
                                        <View>
                                            <Text style={{
                                                color: "#022258",
                                                fontSize: sp(9.5),
                                                lineHeight: 14,
                                                fontFamily: fonts.semiBold,
                                            }}>{" bizibox"}</Text>
                                        </View>
                                        <View>
                                            <Text style={{
                                                color: "#022258",
                                                fontSize: sp(9.5),
                                                lineHeight: 14,
                                                fontFamily: fonts.semiBold,
                                            }}>
                                                אינה מערכת למתן אשראי, תיוך באשראי, השוואת עלויות
                                                פיננסיות או שירותי
                                                יעוץ פיננסי,
                                            </Text>
                                        </View>
                                    </View>
                                    <View>
                                        <Text style={{
                                            color: "#022258",
                                            fontSize: sp(9.5),
                                            lineHeight: 14,
                                            fontFamily: fonts.semiBold,
                                            textAlign: "center",
                                        }}>
                                            ולא עוסקת בתחומים אלה. ל-bizibox אין כל שיקול דעת בנושא
                                            העמדת אשראי או
                                            פתרונות
                                            פיננסים אחרים, והעמדת אשראי, ככל שתיעשה, תיעשה לפי שיקול
                                            דעתו של נותן האשראי
                                            בלבד.
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </ModalWrap>
                )}

                {alertState && (
                    <ModalWrap
                        visible
                        onRequestClose={() => {
                            // //console.log('Modal has been closed.')
                        }}>
                        <View style={__inlineStyles.s7eksou}>
                            <View style={__inlineStyles.s17sntrn}>
                                <Image
                                    style={__inlineStyles.s149bb2e}
                                    resizeMode="contain"
                                    source={require("../../../assets/downloan.png")}
                                />
                                <Text style={{
                                    color: "#022258",
                                    fontSize: sp(25),
                                    fontFamily: fonts.bold,
                                    marginTop: 31,
                                    marginBottom: 10,
                                }}>חדשות טובות!</Text>

                                <View style={__inlineStyles.s1ssw528}>
                                    <Text style={{
                                        color: "#022258",
                                        fontSize: sp(21.5),
                                        fontFamily: fonts.regular,
                                        marginLeft: 5,
                                    }}>
                                        קיימת גרסה חדשה יותר של
                                    </Text>

                                    <Image
                                        style={__inlineStyles.s1hwdt7n}
                                        resizeMode="contain"
                                        source={require("../../../assets/logoForDownload.png")}
                                    />
                                </View>
                                <Text style={{
                                    color: "#022258",
                                    fontSize: sp(21.5),
                                    fontFamily: fonts.regular,
                                }}>מלאה בשיפורים ועדכונים.</Text>

                                <TouchableOpacity
                                    style={[
                                        {
                                            marginTop: 67,
                                            height: 64,
                                            backgroundColor: "#022052",
                                            borderRadius: 32,
                                            width: 245,
                                            alignItems: "center",
                                            justifyContent: "center",
                                            alignContent: "center",
                                            alignSelf: "center",
                                            borderWidth: 3,
                                            borderColor: "#ffffff",
                                        }]}
                                    onPress={this.openURL}>
                                    <Text style={{
                                        color: colors.white,
                                        fontSize: sp(24),
                                        textAlign: "center",
                                        fontFamily: fonts.regular,
                                    }}>{"לחצו לעדכון"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        {
                                            marginTop: 10,
                                        }]}
                                    onPress={this.closeModalDownload}>
                                    <Text style={{
                                        textAlign: "center",
                                        fontSize: sp(17),
                                        fontFamily: fonts.regular,
                                        color: "#007ebf",
                                        textDecorationLine: "underline",
                                        textDecorationStyle: "solid",
                                        textDecorationColor: "#007ebf",
                                    }}>{"הזכר לי מאוחר יותר"}</Text>
                                </TouchableOpacity>
                            </View>
                            <Image
                                style={__inlineStyles.skxu90h}
                                resizeMode="cover"
                                source={require("../../../assets/bgModalDownloadVer.png")}
                            />
                        </View>
                    </ModalWrap>
                )}

                {showtrialBlocked && this.props.companyUi.trialBlockedPopup && (
                    <Modal
                        animationType="fade"
                        transparent
                        visible={this.props.companyUi.trialBlockedPopup}>
                        <Animated.View style={__inlineStyles.s1awyglj}>
                            <TouchableOpacity
                                style={__inlineStyles.s18aey55}
                                onPress={this.animatedTimeBiziboxTrialExpired}/>

                            <View style={{
                                marginTop: 130,
                                width: 715 / 2,
                                height: 276 / 2,
                                backgroundColor: "#ffffff",
                                borderRadius: 5,
                                zIndex: 10,
                                shadowColor: "#a0a0a0",
                                shadowOffset: {
                                    width: 0,
                                    height: 0,
                                },
                                shadowOpacity: 0.8,
                                shadowRadius: 4,
                                elevation: 33,
                                paddingHorizontal: 0,
                                paddingVertical: 0,
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "flex-start",
                            }}>
                                {showLastRowPopup && (
                                    <View style={__inlineStyles.s7mum01}>
                                        <TouchableOpacity
                                            style={__inlineStyles.snjr88i}
                                            onPress={this.animatedTimeBiziboxTrialExpired}>
                                            <Icon
                                                name="close"
                                                type="material-community"
                                                size={25}
                                                color={"#022258"}
                                            />
                                        </TouchableOpacity>
                                        <Image style={__inlineStyles.svhy7li}
                                               source={require("../../../assets/logoB.png")}/>
                                        <Text
                                            style={{
                                                marginTop: 0,
                                                color: "#022258",
                                                fontSize: sp(17),
                                                lineHeight: 24,
                                                fontFamily: fonts.semiBold,
                                            }}>{"אנחנו שמחים שבחרת להצטרף ל- bizibox לעסקים"}</Text>

                                        <Text
                                            style={{
                                                color: "#022258",
                                                fontSize: sp(17),
                                                lineHeight: 24,
                                                fontFamily: fonts.regular,
                                            }}>{"אנו תמיד כאן לשרותך"}</Text>
                                    </View>
                                )}
                                {!showLastRowPopup && (
                                    <Fragment>
                                        <TouchableOpacity
                                            style={__inlineStyles.sxsa5bc}
                                            onPress={this.animatedTimeBiziboxTrialExpired}>
                                            <Icon
                                                name="close"
                                                type="material-community"
                                                size={25}
                                                color={"#022258"}
                                            />
                                        </TouchableOpacity>
                                        <View style={__inlineStyles.syc2rlz}>
                                            <Text
                                                style={{
                                                    color: "#022258",
                                                    fontSize: sp(16),
                                                    lineHeight: 34,
                                                    fontFamily: fonts.semiBold,
                                                }}>{"למעבר ל- bizibox לעסקים - נא לאשר את התשלום"}</Text>
                                        </View>

                                        <TouchableOpacity
                                            onPress={this.approveUpgrade}
                                            style={__inlineStyles.s1lgid9y}>
                                            <Text style={{
                                                color: "#ffffff",
                                                fontFamily: fonts.semiBold,
                                                fontSize: sp(18.5),
                                                textAlign: "center",
                                            }}>{"אישור תשלום"}</Text>
                                        </TouchableOpacity>
                                    </Fragment>
                                )}
                            </View>
                        </Animated.View>
                    </Modal>
                )}

                {badgetPopup && this.props.companyUi.badgetPopup && (
                    <BottomSheetBudgetNav navigation={navigation}
                                          dispatch={dispatch}
                                          company={this.currentCompany}
                                          close={this.closeBadgetPopup}/>
                )}

                {showOneAccount && this.props.companyUi.oneAccount !== null && (
                    <Modal
                        animationType="fade"
                        transparent
                        visible={true}>
                        <Animated.View style={__inlineStyles.s1awyglj}>
                            <View
                                style={__inlineStyles.s18aey55}/>

                            <View style={{
                                marginTop: 130,
                                width: 715 / 2,
                                height: 276 / 2,
                                backgroundColor: "#ffffff",
                                borderRadius: 5,
                                zIndex: 10,
                                shadowColor: "#a0a0a0",
                                shadowOffset: {
                                    width: 0,
                                    height: 0,
                                },
                                shadowOpacity: 0.8,
                                shadowRadius: 4,
                                elevation: 33,
                                paddingHorizontal: 0,
                                paddingVertical: 0,
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "flex-start",
                            }}>
                                <View style={__inlineStyles.s7mum01}>
                                    <TouchableOpacity
                                        style={__inlineStyles.snjr88i}
                                        onPress={this.animatedTimeOneAccount}>
                                        <Icon
                                            name="close"
                                            type="material-community"
                                            size={25}
                                            color={"#022258"}
                                        />
                                    </TouchableOpacity>
                                    <Image style={__inlineStyles.svhy7li}
                                           source={require("../../../assets/logoB.png")}/>

                                    {this.props.companyUi.oneAccount === false && (
                                        <Fragment>
                                            <Text
                                                style={{
                                                    marginTop: 0,
                                                    color: "#022258",
                                                    fontSize: sp(17),
                                                    lineHeight: 24,
                                                    fontFamily: fonts.semiBold,
                                                }}>{"אנחנו שמחים שבחרתם לצרף את חשבונותיכם"}</Text>

                                            <Text
                                                style={{
                                                    color: "#022258",
                                                    fontSize: sp(17),
                                                    lineHeight: 24,
                                                    fontFamily: fonts.regular,
                                                }}>{"התשלום עבור יותר מחשבון בנק אחד הוא 49 ₪"}</Text>
                                        </Fragment>
                                    )}

                                    {this.props.companyUi.oneAccount === true && (
                                        <Fragment>
                                            <Text
                                                style={{
                                                    marginTop: 0,
                                                    color: "#022258",
                                                    fontSize: sp(17),
                                                    lineHeight: 24,
                                                    fontFamily: fonts.semiBold,
                                                }}>{"אחד או יותר מחשבונות הבנק שלך הוסרו בהצלחה"}</Text>

                                            <Text
                                                style={{
                                                    color: "#022258",
                                                    fontSize: sp(17),
                                                    lineHeight: 24,
                                                    fontFamily: fonts.regular,
                                                }}>{"התשלום חשבון בנק אחד הוא 19 ₪"}</Text>
                                        </Fragment>
                                    )}
                                </View>
                            </View>
                        </Animated.View>
                    </Modal>
                )}


                {(user && user.appAgreementPopup) && globalParams && globalParams.ocrPilot && (globalParams.ocrPilot === 1 || (globalParams.ocrPilot === 2 && showModalAgreementOcrPilot2 === true)) && (showModalAgreement !== false) && (
                    <Modal
                        animationType="fade"
                        transparent
                        visible={true}>
                        <Animated.View style={__inlineStyles.s1awyglj}>
                            <View
                                style={__inlineStyles.s18aey55}/>
                            <View style={{
                                marginTop: showModalAgreement === 1 ? 130 : 50,
                                width: 680 / 2,
                                height: showModalAgreement === 1 ? (630 / 2) : (Dimensions.get("window").height - 100),
                                backgroundColor: "#ffffff",
                                borderRadius: 5,
                                zIndex: 10,
                                shadowColor: "#a0a0a0",
                                shadowOffset: {
                                    width: 0,
                                    height: 0,
                                },
                                shadowOpacity: 0.8,
                                shadowRadius: 4,
                                elevation: 33,
                                paddingHorizontal: 0,
                                paddingVertical: 0,
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "flex-start",
                            }}>
                                <View style={{
                                    marginHorizontal: 5,
                                    marginVertical: 0,
                                    flex: 1,
                                    width: "100%",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: (showModalAgreement !== 1 && (showModalAgreement === 2 || showModalAgreement === 8)) ? "space-between" : "flex-start",
                                }}>
                                    {showModalAgreement === 1 && (
                                        <Fragment>
                                            {globalParams.ocrPilot === 2 ? (
                                                <TouchableOpacity
                                                    style={__inlineStyles.s1swzwc2}
                                                    onPress={this.closeModalAgreement}>
                                                    <Icon
                                                        name="close"
                                                        type="material-community"
                                                        size={25}
                                                        color={"#022258"}
                                                    />
                                                </TouchableOpacity>
                                            ) : (
                                                <View style={__inlineStyles.sxgo5z}/>
                                            )}
                                        </Fragment>
                                    )}

                                    {showModalAgreement !== 1 && (
                                        <Fragment>
                                            <View style={__inlineStyles.s45m0u0}>
                                                <TouchableOpacity
                                                    hitSlop={{
                                                        top: 10,
                                                        bottom: 10,
                                                        left: 10,
                                                        right: 10,
                                                    }}
                                                    onPress={this.backToAgreement}
                                                    style={__inlineStyles.s1smyam4}>
                                                    <Icon
                                                        name="chevron-small-right"
                                                        type="entypo"
                                                        size={36}
                                                        color={"#022258"}
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                        </Fragment>
                                    )}


                                    <Fragment>
                                        {showModalAgreement === 1 && (
                                            <Fragment>
                                                <Text
                                                    style={{
                                                        marginTop: 0,
                                                        color: "#022258",
                                                        fontSize: sp(17.5),
                                                        textAlign: "center",
                                                        fontFamily: fonts.bold,
                                                    }}>{"אנו מברכים אותך לרגל הצטרפותך\n" +
                                                    "לשירות bizibox לרואה חשבון "}</Text>

                                                <Text
                                                    style={{
                                                        color: "#022258",
                                                        fontSize: sp(17),
                                                        lineHeight: 22.5,
                                                        textAlign: "center",
                                                        marginBottom: 25,
                                                        fontFamily: fonts.semiBold,
                                                    }}>{"שיאפשר לך לשלוח צילומי מסמכים\n" +
                                                    "לתוכנת הנה\"ח ישירות מהטלפון הנייד"}</Text>
                                            </Fragment>
                                        )}
                                        {showModalAgreement !== 1 && (
                                            <Fragment>
                                                <View style={{
                                                    height: (Dimensions.get("window").height - 100) - ((showModalAgreement === 2 || showModalAgreement === 8) ? 220 : 50),
                                                    width: "97%",
                                                }}>
                                                    <ScrollView
                                                        ref={ref => {
                                                            this.listView = ref;
                                                        }}
                                                        onContentSizeChange={() => {
                                                            this.listView.scrollTo({y: 0});
                                                        }}
                                                        keyboardShouldPersistTaps="always"
                                                        style={__inlineStyles.sxiz9cz}
                                                        contentContainerStyle={{
                                                            marginHorizontal: 15,
                                                            marginTop: 10,
                                                            paddingBottom: 10,
                                                        }}
                                                    >
                                                        {showModalAgreement === 2 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"הסכם רישיון שימוש bizibox  לסריקת מסמכים  \n" +
                                                                    "[עודכן בתאריך: 8 מרס, 2021]\n"
                                                                }</Text>

                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"\"הקדמה\""}</Text>{
                                                                "\n" +
                                                                "חברת איי-פקט בע\"מ ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"החברה\""}</Text>{

                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אנחנו\""}</Text>{

                                                                "), מאפשרת למשתמש (כהגדרתו מטה) לסרוק מסמכים באמצעות \"bizibox לסריקת מסמכים\" אשר זמינה למשתמש הן בפורטל האינטרנטי של החברה  והן ביישומון (ביחד, יקראו הפורטל האינטרנטי והיישומון "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"האפליקציה\""}</Text>{

                                                                ").\n"}
                                                                <Text>{"השימוש באפליקציה והשירותים הניתנים ו/או שיינתנו בה ו/או באמצעותה כפופים גם "}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 3,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"למדיניות הפרטיות"}</Text>
                                                                    {", "}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 4,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"מדיניות האחריות הכללית"}</Text>
                                                                    {
                                                                        " ו-"}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 5,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"מדיניות הקניין הרוחני והשימושים אסורים"}</Text>
                                                                    {
                                                                        " של החברה ו"}

                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 6,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס"}</Text>
                                                                    {" (ביחד יקראו תנאי הסכם רישיון זה, מסמכי המדיניות והסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס "
                                                                    }<Text
                                                                        style={__inlineStyles.smmolme}>{"\"תנאי הרישיון\""}</Text>{
                                                                        " או "
                                                                    }<Text
                                                                        style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>{

                                                                        "). \n"}
                                                                </Text>

                                                                {"אישור תנאי הרישיון מהווים את הסכמתך ומודעותך לתוכנם וכן את והתחייבותך לפעול בהתאם ובכפוף להם. \n" +
                                                                    "הינך רשאי לסיים את ההסכם בכל רגע נתון וזאת באמצעות שליחת הודעה לחברה בכתובת service@bizibox.biz לאחר קבלת הודעתך, החברה תחסום את גישתך לאפליקציה באופן מידי. \n" +
                                                                    "עליך לדעת כי תנאי הרישיון עלולים להשתנות. אנו ניידע אותך ונבקש את הסכמתך לכך בעת שינויים מהותיים בהסכם ע\"י \"פופ-אפ\" אשר יופיע בעת הכניסה לאפליקציה.\n" +
                                                                    "האמור בתנאים אלה מתייחס באופן שווה לנשים וגברים, והשימוש בלשון זכר נעשה מטעמי נוחות. כותרות הסעיפים בהסכם זה נועדו לנוחות בלבד, ואין להתחשב בהן בפרשנות תנאי הרישיון. \n"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"מי רשאי להשתמש באפליקציה"}</Text>{
                                                                "\n" +
                                                                "לתשומת ליבך כי השימוש באפליקציה מוגבל אך ורק למשתמש אשר נתן את הרשאתו המפורשת לרו\"ח ו/או יועץ המס שלו ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"רו\"ח\""}</Text>{

                                                                ") לעשות שימוש בתוכנת bizibox לרו\"ח ויועצי מס לצורך מתן שירותי הנהלת חשבונות וייעוץ מס עבורו ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{

                                                                " או "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"המשתמש\""}</Text>{

                                                                "). בכך, המשתמש והשימוש בנתוניו כפוף לתנאי הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הסכם רו\"ח\""}</Text>{

                                                                "). במידה ואינך מסכים לשימוש כאמור, נא הודע לנו מידית על כך באמצעות שליחת הודעה לחברה בכתובת service@bizibox.biz. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"רישיון השימוש באפליקציה"}</Text>{

                                                                " \n" +
                                                                "במהלך תקופת ההסכם, בכפוף לכל דין, לנכונות הצהרותיך ומילוי כלל התחייבויותיך על פיו, החברה מעניקה לך בזאת רישיון שימוש מוגבל (כלומר, הרישיון ניתן לביטול, בלתי-ייחודי, בלתי ניתן להעברה, ולא ניתן להעניק בו רישיונות-משנה) באפליקציה ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הרישיון\""}</Text>{
                                                                " או "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"רישיון השימוש\""}</Text>{

                                                                ").\n" +
                                                                "מובהר בזאת כי החברה תהיה זכאית להעניק לכל צד שלישי אחר רישיון זהה או דומה לרישיון השימוש לפי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"השימוש באפליקציה"}</Text>{

                                                                "\n" +
                                                                "באמצעות האפליקציה תוכל לסרוק מסמכים כגון קבלות, חשבוניות, צילומי צ'קים וכד' ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מסמכים פיננסיים\""}</Text>{

                                                                "), לרכז אותם בארכיון פיננסי ייעודי ולהעבירם באופן מקוון לרוה\"ח או יועץ המס שלך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הצהרת המשתמש"}</Text>{

                                                                " \n" +
                                                                "באישורך והסכמתך לתנאי הרישיון, יש בכדי להוות את הצהרתך להיבטים הבאים: \n" +
                                                                "קראת את הסכם המייצגים, אתה מודע לתנאיו ואתה מעניק בזאת הרשאת שימוש בנתוניך כמפורט בו וכנדרש כתנאי סף בהסכם זה.\n" +
                                                                "לא קיימת כל מניעה חוקית, חוזית או אחרת להתקשרותך בתנאי הרישיון ו/או בביצוע התחייבויותיך על פיהם ו/או ביחס לשימושך באפליקציה. \n" +
                                                                "שימושך באפליקציה יעשה בכפוף לאמור בתנאי הרישיון ובהתאם לכל דין (לרבות חוק הגנת הפרטיות והתקנות מכוחו).\n"
                                                            }<Text style={__inlineStyles.smmolme}>{"כללי"}</Text>{
                                                                " \n" +
                                                                "מטעמי אבטחת מידע נדרש כי שימושך באפליקציה יעשה בשם משתמש וסיסמה אישיים. \n" +
                                                                "השימוש באפליקציה אינו תחליף להפעלת שיקול דעתך העצמאי. יובהר כי אין לראות בהענקת הרישיון בכדי לספק לך או לצד ג' ייעוץ מכל סוג. \n" +
                                                                "תנאי השימוש אינם יוצרים ולא יתפרשו כאילו הם יוצרים יחסי שותפות, מיזם משותף, יחסי עובד-מעסיק, יחסי שליחות או יחסי נותן-מקבל זיכיון בין הצדדים. \n" +
                                                                "סמכות השיפוט הבלעדית לדון בכל מחלוקת ו/או סכסוך בקשר עם תנאי הרישיון תהא נתונה לבית המשפט המוסמך במחוז תל אביב. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"פניה לחברה"}</Text>{

                                                                " \n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאי השימוש, הינך מוזמן לפנות אלינו באמצעות דואר אלקטרוני בכתובת: service@bizibox.biz  או בצור קשר דרך אתר החברה https://www.bizibox.biz."}
                                                            </Text>
                                                        )}

                                                        {(showModalAgreement === 3 || showModalAgreement === 8) && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"מדיניות הפרטיות - אפליקציה לסריקת מסמכים (\"המדיניות\")\n" +
                                                                    "[עודכן בתאריך: 8 מרס, 2021]\n"}
                                                                </Text>
                                                                {"כאמור בהסכם רישיון שימוש באפליקציה לסריקת מסמכים ("}
                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>
                                                                {" ו"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"\"האפליקציה\""}</Text>{


                                                                " בהתאמה), השימוש באפליקציה כפוף בין השאר למדיניות הפרטיות, אשר מהווה חלק בלתי נפרד מההסכם. ביטויים אשר לא הוגדרו במדיניות הפרטיות, תהא להם משמעות הזהה למשמעותם בהסכם, לרבות הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס (להלן יוגדר במדיניות פרטיות זו כ"

                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הסכם רו\"ח\""}</Text>{

                                                                ").\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"על מי חלה המדיניות?"}</Text>{


                                                                "\n" +
                                                                "מדיניות זו חלה  על משתמשים אשר נתנו הרשאתם המפורשת לרו\"ח ו/או יועצי המס לעשות שימוש בתוכנת bizibox לרו\"ח ויועצי מס (להלן תוגדר במדיניות פרטיות זו כ"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"תוכנת רו\"ח\""}</Text>{


                                                                ") לצורך מתן שירותי הנהלת חשבונות וייעוץ מס להם (להלן: "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{


                                                                "). \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"הסכמה"}</Text>{


                                                                " \n" +
                                                                "מדיניות הפרטיות המפורטת במסמך זה מהווה הסכם משפטי מחייב ואכיף בינך לבין החברה. לפיכך, הנך מתבקש לקרוא אותה בקפידה רבה. \n" +
                                                                "בעצם השימוש המבוצע בנתוניך באפליקציה, בין אם על ידך ובין אם ע\"י משתמש לו סיפקת את נתוניך לרבות רו\"ח ו/או יועץ מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מורשה מטעמך\""}</Text>{


                                                                "), הינך מצהיר כי קראת והבנת את מדיניות הפרטיות, כי ניתנה לך האפשרות לעיין בה, וכי הינך מסכים לכל התנאים המפורטים בה. \n" +
                                                                "אם אינך מסכים לאי אילו מהתנאים המפורטים להלן, הנך מחויב, באופן מידי, להימנע מכניסה ו/או מכל שימוש באפליקציה בכל אופן ו/או להודיע זאת למורשה מטעמך. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"איזה מידע אנחנו רשאים לאסוף במסגרת המידע המוזן לאפליקציה?"}</Text>{


                                                                " \n" +
                                                                "הסוג הראשון של מידע שהחברה אוספת הנו מידע אנונימי ואינו מזהה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מידע לא אישי\""}</Text>{


                                                                "). \n" +
                                                                "מידע לא אישי הוא כל מידע גלוי אשר זמין לחברה בשעה שתשתמש באפליקציה, ואינו מאפשר את זיהויך. \n" +
                                                                "מידע לא אישי, כולל מידע אנונימי, טכני וכן מידע שנאסף אודות התנהגות המשתמש באפליקציה, ועשוי לכלול, בין היתר, את פעילותו באפליקציה, את זהות מערכת ההפעלה, זרם הקשות (click-stream), רזולוציית מסך המכשיר ממנו מתבצעת הגישה לאפליקציה וכיוצ\"ב. \n" +
                                                                "הסוג השני של מידע שהחברה אוספת הנו מידע אישי מזהה. ככלל, בהסכמתך למדיניות זו, אתה מאשר לנו להשתמש בכל הנתונים והמידע אשר בהם אתה ו/או מורשה מטעמך ביצע/ת בהם שימוש מכל סוג (כהגדרתם בהסכם רו\"ח), הן במסגרת ה\"שימוש באפליקציה\" ובפורטל (ר' פירוט בהסכם) והן במסגרת \"רישיון השימוש בתוכנה\" ו\"השימוש בתוכנה\" (ר' פירוט בהסכם רו\"ח) (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מידע אישי\""}</Text>{


                                                                "). אינך מחויב למסור מידע אישי. \n" +
                                                                "המידע האישי, מאפשר לחברה לזהות באופן אישי את המשתמש ו/או את מושא הנתונים ובדרך כלל נושא אופי פרטי או רגיש. \n" +
                                                                "המשתמש מספק באופן אוטומטי בהתאם לרשת או למכשיר בהם מבוצע השימוש. מידע זה נאסף בין השאר על מנת לשפר את חוויית המשתמשים ולמטרות אבטחה. \n" +
                                                                "בנוסף, אנו אוספים מידע אישי הנמסר על-ידי המשתמש באופן מודע ומרצונו החופשי במהלך השימוש באפליקציה. מידע זה כולל בין היתר מידע המצוי ב\"מסמכים פיננסיים\" (כהגדרתם בהסכם), את ה\"נתונים\" (כהגדרתם בהסכם רו\"ח), וכן כל מידע המתקבל עם ו/או עקב השימוש באפליקציה ו/או באמצעות תוכנת רו\"ח ,וכן כל תוצר שהופק באמצעותן. \n" +
                                                                "כחלק מהשימוש באפליקציה, כל משתמש נדרש בפתיחת חשבון אישי. המידע להלן נאסף במסגרת פתיחת החשבון: (א) כתובת דואר-אלקטרוני; (ב) שם מלא; (ג) מספר ח.פ./ע.מ.(במידה ומדובר בעוסק מורשה); (ד) פרטי חשבון בנק ו/או כרטיסי אשראי; (ה) מספר טלפון סלולארי; (ו) שם משתמש וסיסמת כניסה לפורטל ו/או לאפליקציה; (ז) פרטי אמצעי תשלום (המידע נאסף על-ידי ספקי שירותי סליקה כמפורט להלן); ו- (ח) כל הפרמטרים הנדרשים להתחברות לכל מקורות המידע הפיננסי אשר ברשות המשתמש ו/או מורשה מטעמו אשר ברצונו לקשר לאפליקציה ו/או לתוכנה, לרבות שמות המשתמש והסיסמאות הרלוונטיות לכל אחד ממקורות המידע הפיננסי.\n" +
                                                                "המידע האישי שמסרת לחברה יישמר במאגר המידע המאובטח של החברה והגישה אליו תהיה מוגבלת בלבד. כמו כן, מידע אודות שימושים ספציפיים שביצעת באפליקציה, ייאסף אף הוא וייחשב כחלק מה-\"מידע האישי\" כאמור לעיל.\n" +
                                                                "כאמור בהסכם, באמצעות האפליקציה תוכל לסרוק מסמכים פיננסיים, לרכז אותם בארכיון פיננסי ייעודי ולהעבירם באופן מקוון לרוה\"ח או יועץ המס שלך. ע\"מ שתוכל לבצע את השימוש באפליקציה, עליך לתת לנו הרשאת גישה למכשיר בו מותקנת האפליקציה:\n" +
                                                                "הרשאה לקבלת Push Notifications  - הרשאה זאת מתבקשת על מנת שהמשתמש יוכל לקבל התראות \"דחיפה\", (ר' פירוט מטה).\n" +
                                                                "הרשאת גישה למצלמת המכשיר וגישה לגלריית  התמונות, והתקני אחסון וזיכרון במכשיר - הרשאה זאת מתבקשת עבור אפליקציית סריקת המסמכים הפיננסיים ישירות ממכשירך.\n" +
                                                                "(להלן יחדיו: "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"המידע\""}</Text>{


                                                                ")\n" +
                                                                "הנך מסכים ומצהיר בזאת שהמידע האישי שהינך מספק לנו, בין אם ישירות ובין אם ע\"י מורשה מטעמך, נמסר מרצונך החופשי, על מנת שנוכל לספק עבורך את שירותי האפליקציה וכן הינך מסכים כי נשמור את המידע שסיפקת לנו במאגר מידע (אשר יתכן ויירשם בהתאם לדרישות הדין). \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימוש במידע"}</Text>{


                                                                "\n" +
                                                                "אנו נשתמש במידע האישי שמסרת ו/או במידע הסטטיסטי שנאסף אצלנו לצורך אספקת שירותים, לצורך שינוי ושיפור התכנים, כך שיתאימו לאופי המשתמש, לרבות להעדפותיך ממש, כפי שמשתקף מניתוח המידע הסטטיסטי שנאסף בחברה לגבי הרגלי השימוש באפליקציה.\n" +
                                                                "המידע שנאסוף, לרבות באמצעות השימוש בקבצי 'עוגיות' (ראה בהמשך), עשוי לזהות אותך בכל פעם שתיכנס לאפליקציה וכך לייתר את הצורך בהזנת שם המשתמש והסיסמא בכניסותיך החוזרות לאפליקציה.\n" +
                                                                "אנו נשתמש במידע האישי שמסרת על מנת ליצור איתך קשר בעת הצורך, ו/או, במידה ונתת את הסכמתך לכך ע\"י סימון V בתיבה המיועדת לכך, לשלוח אליך מדי פעם פרסומות ו/או הודעות באמצעות דואר אלקטרוני לפי הפרטים שמסרת בעת הרישום, ובהם עדכונים על מבצעים שונים באפליקציה, חידושים בשירותים הניתנים, שוברי הנחה, הודעות ו/או פרסומות שונות, בין מטעם החברה ובין מטעם צדדים שלישיים (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"דברי פרסומת\""}</Text>{


                                                                "). \n" +
                                                                "סימון ה-V בתיבה המיועדת לכך, כמו גם המשך השימוש שלך באפליקציה והסכמתך לכללי מדיניות זו מהווים הסכמה לקבלת דברי פרסומת בהתאם להוראות סעיף 30א לחוק התקשורת (בזק ושירותים), התשמ\"ב–1982. לתשומת לבך כי, בכפוף להוראות הדין, בכל עת תוכל לבחור לחדול מלקבל הודעות דברי פרסומת כאמור על-ידי מחיקת פרטיך מרשימת הדיוור של האפליקציה. זאת, באמצעות משלוח בקשה להסרה מרשימת הדיוור ע\"י לחיצה על \"הסר\" בגוף ההודעה מרגע בו הסכמה זו ניתנת, כל חומר שנשלח אליך מטעם החברה לא יחשב כספאם מכל סוג ומין אשר מהווה או יש בו כדי להוות הפרה של חוק הספאם. \n" +
                                                                "\n" +
                                                                "אנו נשתמש במידע הסטטיסטי שנאסף ו/או נאגר אצלנו לצרכינו הפנימיים, לרבות על מנת לדאוג לתפעול האפליקציה ופיתוחה, לשיפור המבנה שלה, השירותים הניתנים בה וכד'. לשם כך, עשויים אנו להסתייע בצדדים שלישיים לצורך איסוף וניתוח המידע הסטטיסטי והאנונימי כדי ללמוד על הרגלי השימוש שלך ושל יתר משתמשי האפליקציה באופן שלא יזהה אותך ו/או את יתר המשתמשים באופן אישי. \n" +
                                                                "אנו נשתמש במידע שמסרת או במידע שנאסף אצלנו לכל מטרה אחרת בקשר עם אספקת השירותים המוצעים באפליקציה, לרבות כל מטרה המפורטת במדיניות זו ו/או בתנאי השימוש.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"איסוף מידע לצרכים סטטיסטיים"}</Text>{


                                                                "\n" +
                                                                "החברה נעזרת בחברות שונות המספקות לה ניתוחים סטטיסטיים אודות השימוש באפליקציה. החברות אוספות ומנתחות מידע על היקף השימוש באפליקציה, תדירות השימוש בהם, מקורות הגישה של המשתמשים אליהם וכיוצא בזה. המידע הנאסף הוא סטטיסטי במהותו, הוא איננו מזהה אותך אישית והוא נועד לצרכי ניתוח, מחקר ובקרה.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"מסירת מידע ואיסוף המידע"}</Text>{


                                                                "\n" +
                                                                "המידע שמסרת לחברה ישמר במאגר המידע של החברה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מאגר המידע\""}</Text>{


                                                                "). \n" +
                                                                "בעת מסירת המידע האישי לחברה, עליך להקפיד למסור פרטים נכונים, מלאים ולא שגויים או מסולפים. ככל שיחולו שינויים במידע האישי אותו מסרת בעת הרישום, תתבקש לעדכן את הנתונים בחשבון המשתמש שלך באפליקציה. \n" +
                                                                "המידע הסטטיסטי הנאסף בעת השימוש באפליקציה על-ידינו מכיל רק את המידע הנחוץ לנו לצורך מתן השירותים ושיפורם. אנו נעשה במידע זה שימוש בכפוף למדיניות הפרטיות המפורטת להלן ובהתאם להוראות חוק הגנת הפרטיות, התשמ\"א–1981 (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"חוק הגנת הפרטיות\""}</Text>{


                                                                "). \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"מידע אישי"}</Text>{


                                                                " – החברה לא תעביר לצדדים שלישיים את המידע האישי אלא באחד המקרים המפורטים להלן: \n" +
                                                                "במידה והחברה ביקשה את רשותך, ואת/ה נתת את הסכמתך המפורשת לכך;\n" +
                                                                "במקרה שתפר את ההסכם;\n" +
                                                                "במידה ויתקבל צו מבית משפט או מכל ערכאה מוסמכת אחרת, המורה לחברה למסור את פרטיך או המידע האישי אודותיך לידי בית המשפט או הערכאה האחרת או לידי צד שלישי כלשהו; \n" +
                                                                "במקרה של מחלוקת משפטית בינך לבין החברה שתחייב את חשיפת פרטיך;\n" +
                                                                "בכל מקרה שהחברה תסבור, כי מסירת המידע נחוצה כדי למנוע נזק חמור לגופך או לרכושך או לגופו או לרכושו של צד שלישי;\n" +
                                                                "החברה תהיה רשאית להעביר את פרטיך והמידע שנאסף בעקבות השימוש שעשית באפליקציה לחברות אחרות הקשורות לחברה, ובלבד שהן תשתמשנה במידע זה רק על-פי הוראות מדיניות פרטיות זו;\n" +
                                                                "במקרה שהחברה תתמזג עם גוף אחר או תמזג את פעילותיה עם פעילותו של צד שלישי - היא תהיה זכאית להעביר לתאגיד החדש העתק מן המידע שנאגר אודותיך או כל מידע סטטיסטי שבידיה, ובלבד שתאגיד זה יקבל על עצמו את הוראות מדיניות פרטיות זו.\n" +
                                                                "במידה ומסירת המידע האישי הינה לעובדים המוסמכים של החברה ו/או לשלוחים מטעמה ו/או לפועלים מטעמה, והיא במידה הנדרשת והחיונית לצורך אספקת השירותים ותפעול הפורטל ו/או האפליקציה; \n" +
                                                                "במידה ומסירת המידע נעשית עפ\"י דין.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"מידע סטטיסטי"}</Text>{


                                                                " – החברה עשויה להעביר מידע סטטיסטי, בתמורה או שלא בתמורה, לצדדים שלישיים המצויים איתם בקשרים עסקיים או אחרים, לרבות חברות העוסקות בניתוח מידע סטטיסטי אנונימי כאמור לצורך שיפור השירותים המוצעים באפליקציה, לפי שיקול דעתם הבלעדי של החברה.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"עוגיות\" (Cookies) ואחסון מקומי"}</Text>{


                                                                "\n" +
                                                                "בשעת השימוש באפליקציה, החברה או צדדים שלישיים עשויים להשתמש בטכנולוגיה אשר מקובלת בתעשייה ומוכרת כ\"עוגיות\" ו-Flash (או טכנולוגיות דומות), המאחסנת מידע מסוים במכשיר של המשתמש, מאפשרת לחברה להפעיל מאפיינים מסוימים באופן אוטומטי, ומשפרת את חווית השימוש של המשתמש בשירותי החברה. \n" +
                                                                "העוגיות נדרשות בין השאר לצורך תפעול האפליקציה באופן שוטף, ובכלל זה, בכדי לאסוף נתונים אודות הרגלי השימוש באפליקציה ולזהות דפוסי משתמשים, לאימות פרטים, להתאמת להעדפותיך האישיות ולצרכי אבטחת מידע.\n" +
                                                                "עוגיות ניתנות למחיקה.  עם זאת, יש לשים לב כי אם המשתמש ימחק את העוגיות או לא יאפשר את אחסונן, או אם ישנה את המאפיינים של Flash, החוויה המקוונת של המשתמש עלולה להיות מוגבלת.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"זכות עיון במידע"}</Text>{


                                                                "\n" +
                                                                "על-פי חוק הגנת הפרטיות, כל אדם זכאי לעיין בעצמו, או על-ידי בא-כוחו שהרשהו בכתב או על-ידי אפוטרופוסו, במידע שעליו המוחזק במאגר מידע. אדם שעיין במידע שעליו ומצא כי אינו נכון, שלם, ברור או מעודכן, רשאי לפנות לבעל מאגר המידע בבקשה לתקן את המידע או למוחקו. אם בעל המאגר סירב למלא בקשה זו, עליו להודיע על כך למבקש באופן ובדרך שנקבעו בתקנות. על סירובו של בעל מאגר מידע לאפשר עיון ועל הודעת סירוב לתקן או למחוק מידע, רשאי מבקש המידע לערער לפני בית משפט השלום באופן ובדרך שנקבעו בתקנות.\n" +
                                                                "בנוסף, אם המידע שבמאגרי החברה משמש לצורך פניה אישית אליך, בהתבסס על השתייכותך לקבוצת אוכלוסין, שנקבעה על-פי איפיון אחד או יותר של בני אדם ששמותיהם כלולים במאגר (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"פניה בהצעה מסחרית\""}</Text>{


                                                                "), כי אז אתה זכאי על-פי חוק הגנת הפרטיות, לדרוש בכתב שהמידע המתייחס אליך יימחק ממאגר המידע. החברה תימחק במקרה זה מידע הדרוש לה רק כדי לפנות אליך בהצעות מסחריות כאמור לעיל. מידע הדרוש להחברה לשם ניהול עסקיה - לרבות תיעוד פעולות מסחריות ואחרות שביצעת באפליקציה - יוסיף להישמר בהחברה על-פי דין, אך לא ישמש עוד לצורך פניות אליך. אם בתוך 30 יום לא תקבל הודעה כי המידע שנתבקשה החברה למחוק אכן נמחק על-פי סעיף זה, תהיה זכאי לפנות לבית משפט השלום באופן הקבוע בתקנות שמכוח החוק, כדי שיורה להחברה לפעול כאמור.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הודעות Push\""}</Text>{


                                                                "\n" +
                                                                "החברה מיישמת ו/או עלולה ליישם בעתיד, במסגרת השימוש באפליקציה, שירות הודעות בדחיפה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הודעות ה-Push\""}</Text>{


                                                                ") המאפשר לשלוח התראות וצלילים אף אם האפליקציה איננה פעילה, זאת, דרך שרתי מערכת ההפעלה של המחשב בו מבוצע השימוש באפליקציה. \n" +
                                                                "יתכן, כי במסגרת השימוש באפליקציה, תישלחנה, מעת לעת, למחשבך הודעות Push באמצעותן תוכל להתעדכן אודות מוצרים ושירותים נוספים שהחברה סבורה כי אתה עשוי למצוא בהם עניין, וכן לקבל מידע נוסף אודות החברה ושירותיה. הודעות ה-Push תישלחנה בזמנים ובתדירות כפי שייקבע על-ידי החברה. \n" +
                                                                "הינך מצהיר כי ידוע לך שהודעות ה-Push עשויות לכלול מסרים שעשויים להיחשב כ-\"דבר פרסומת\" כהגדרתו בסעיף 30א לחוק התקשורת (בזק ושידורים), התשס\"ח–2008, והינך רשאי לבטל או לעדכן את האפשרות לקבל את הודעות ה-Push, כולן או מקצתן, בכל עת, באמצעות שינוי הגדרות האפליקציה במכשיר הנייד שברשותך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שירותי צדדים שלישיים"}</Text>{


                                                                " \n" +
                                                                "אנו רשאים להשתמש באפליקציה או בשירותי צד שלישי על מנת לאסוף, לאחסן ו/או לעבד את המידע שנאסף במסגרת הפורטל ו/או האפליקציה. אנו עושים מאמצים על מנת להתקשר עם צדדים שלישיים המפרסמים מדיניות פרטיות החלה על איסוף, אחסון, עיבוד ושימוש במידע אישי ובמידע לא אישי. שירותי צדדים שלישיים כוללים, בין היתר, Google Analytics, אשר מדיניות הפרטיות שלה מפורסמת בכתובות: https://www.google.com/policies/privacyוחברת קארדקום בע\"מ, אשר פרטים בנוגע למדיניות הפרטיות שלה ניתן למצוא בכתובות: http://www.cardcom.co.il/MainPage.aspx. \n" +
                                                                "יחד עם זאת, לחברה אין כל שליטה על צדדים שלישיים אלה. אנו ממליצים לך לקרוא את תנאי השימוש ומדיניות הפרטיות של צדדים שלישיים אלה ו/או לפנות אליהם במישרין על מנת שתוכל לדעת אילו סוגי מידע נאספים לגביך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שינויים במדיניות הפרטיות"}</Text>{


                                                                "\n" +
                                                                "החברה שומרת על זכותה לשנות מדיניות פרטיות זו בכל זמן, ומבקשת מכלל המשתמשים לשוב ולבקר בדף זה לעיתים קרובות ככל האפשר. \n" +
                                                                "אנו נודיע למשתמש על כל שינוי מהותי בתנאי מדיניות פרטיות זו, על-ידי פופ-אפ בכניסה למוצר המבקש אישור מחדש למדיניות הפרטיות\n" +
                                                                " שינויים שאינם מהותיים יכנסו לתוקף תוך שבעה (7) ימים ממועד ההודעה כאמור. כל שאר השינויים במדיניות הפרטיות ייכנסו לתוקף באופן מידי והמשך השימוש שלך באפליקציה לאחר תאריך העדכון האחרון יהווה הסכמה שלך לכך שהשינויים יחייבו אותך. \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"שאלות"}</Text>{


                                                                "\n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאים, הינך מוזמן לפנות אלינו ב”צור קשר” דרך האתר https://www.bizibox.biz או באמצעות דואר אלקטרוני בכתובת: service@bizibox.biz. אנו נעשה את מירב המאמצים לחזור אליך תוך זמן סביר.\n"}
                                                            </Text>
                                                        )}
                                                        {showModalAgreement === 5 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"מדיניות קניין רוחני ושימוש אסורים כלליים באפליקציית bizibox לסריקת מסמכים\n" +
                                                                    "[עודכן בתאריך: 30/11/20]\n" +
                                                                    "\n"}</Text>

                                                                {
                                                                    "כאמור בהסכם רישיון שימוש באפליקציית bizibox לסריקת מסמכים, השימוש באפליקציה כפוף בין השאר למדיניות הקניין הרוחני ושימוש אסורים כלליים אשר מהווה חלק בלתי נפרד מ\"תנאי הרישיון\". ביטויים אשר לא הוגדרו במדיניות זו, תהא להם משמעות הזהה למשמעותם בהסכם. אנא קרא בעיון את ההוראות הבאות:\n"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"קניין רוחני"}</Text>{


                                                                " \n" +
                                                                "מלוא זכויות הקניין הרוחני באפליקציה הנם בבעלות קניינית מלאה ובלעדית של החברה ו/או בשימושה לפי רישיון שימוש שקיבלה. \n" +
                                                                "בין זכויות קניין רוחני אלו, אך לא רק ומבלי להגביל את כלליות האמור: שמות מתחם (בין אם רשומים או ניתנים לרישום ובין אם לאו), חוויית משתמש, תוכן (מילולי, חזותי, קולי, או כל שילוב שלהם או חלק מהם וכן עיצובו, עיבודו, עריכתו ודרך הצגתו), טקסט, מידע, גרפיקה, עיצובים, תמונות, צילומים, וידאו/סרטונים, לוגו, סמלים, ממשקים, הודעות, מוניטין, זכויות יוצרים, סימני מסחר (בין רשומים ובין אם לאו), פטנטים, רעיונות, פיתוחים, קוד מקור, שיטות, תהליכים, טכנולוגיות, כל זכויות דומות באשר הן.\n" +
                                                                "המשתמש לא יעתיק, ישכפל, יפיץ, יפרסם, ישדר, יציג, ישנה, יעבד או יעשה כל שימוש באפליקציה לכל מטרה, שלא הותרה במפורש לפי תנאי השימוש, ובכלל זה כל שימוש העשוי לפגוע בזכויות הקניין הרוחני של החברה ו/או של צד ג' אחר כלשהו. \n" +
                                                                "המשתמש לא יעביר בכל דרך שהיא לצד ג' כלשהו כל ו/או חלק מהקניין הרוחני של החברה ו/או מהאפליקציה ו/או מרישיון השימוש שלו, ללא קבלת הסכמה מפורשת מראש ובכתב מאיתנו ובכפוף לה.  \n" +
                                                                "אישור תנאי השימוש על ידך מהווה הסכמה לכך שנבצע שימוש מכל סוג וכפי שנמצא לנכון, בכל משוב, המלצה או רעיון מכל סוג שהוא, שתעביר לחברה. בכך מוענק לנו רישיון תמידי, הניתן להעברה ולרישוי משנה, גלובלי, בלתי חוזר, משולם במלואו וללא חיוב בתגמולים להשתמש בכל דרך שהיא באלו. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"זכויות ושימושים בתמונות המסמכים הפיננסיים"}</Text>{


                                                                "\n" +
                                                                "השימוש באפליקציה מותנה בכך שצילום המסמכים שתעשה במסגרת שימושך באפליקציה יהיה של המסמכים הפיננסיים האישיים שלך בלבד. \n" +
                                                                "הזכויות במסמכים הפיננסיים אותם תצלם שייכות לך, ואתה מעניק לחברה רישיון חינם, כלל-עולמי, לא בלעדי, בלתי ניתן לביטול וניתן להעברה להשתמש, להעתיק, להפיץ, להכין יצירות נגזרות, ולבצע כל פעולה אחרת הנדרשת עפ\"י שיקול דעת החברה לצורך אספקת השירותים לפי תנאי הרישיון, והכול בהתאם למדיניות הפרטיות ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"רשות השימוש של החברה\""}</Text>{


                                                                ").\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימושים אסורים"}</Text>{


                                                                "\n" +
                                                                "פעולות מסוימות אסורות בעת השימוש באפליקציה, אי עמידה בהוראות המצוינות להלן אף עשויה לחשוף את המשתמש לחבות אזרחית ו/או פלילית. אינך רשאי (ואינך רשאי להתיר לכל צד שלישי) לבצע שימוש ו/או פעולה מבין השימושים שיפורטו להלן, אלא אם הותר לך במפורש על-פי תנאי שימוש אלה: \n" +
                                                                "להשתמש באפליקציה לכל מטרה בלתי חוקית, בלתי מוסרית, בלתי-מורשית ו/או אסורה. \n" +
                                                                "להשתמש באפליקציה למטרות מסחריות או שאינן פרטיות, ללא הסכמה מפורשת של החברה בכתב ומראש. \n" +
                                                                "להסיר או להפריד מהאפליקציה הגבלות וסימנים המציינים זכויות קנייניות של החברה והנך מצהיר ומתחייב בזאת כי תציית לכל החוקים החלים בעניין זה. \n" +
                                                                "להפר ו/או לפגוע בזכויות המשתמשים לפרטיות וזכויות אחרות, או לאסוף מידע אישי מזהה אודות משתמשים ללא הסכמתם המפורשת, בין אם באופן ידני או באמצעות שימוש בכל רובוט, עכביש, זחלן, כל יישום חיפוש או אחזור, או שימוש באמצעי, בתהליך או בשיטה ידניים או אוטומטיים אחרים על מנת להיכנס לאתר ולאחזר, לאסוף ו/או לשאוב מידע. \n" +
                                                                "לפגוע או לשבש בפעולת האפליקציה ו/או האפליקציה או השרתים או הרשתות המאחסנות את האתר, או להפר כל חוק, תקנה, דרישה, נוהל או מדיניות של שרתים או רשתות כאמור. \n" +
                                                                "להצהיר הצהרות שקריות או להציג מצג שווא בנוגע לקשר שלך עם כל אדם או גוף, או לציין במפורש או במרומז כי החברה משויכת אליך בכל דרך שהיא, מעניקה חסות, תומכת בך, באתר שלך, בעסקך או בהצהרותיך, או להציג מידע שקרי או לא מדויק אודות החברה. \n" +
                                                                "לבצע כל פעולה היוצרת או העלולה ליצור עומס גדול ובלתי סביר על תשתית האפליקציה.\n" +
                                                                "לעקוף את כל האמצעים בהם החברה משתמשת על מנת למנוע או להגביל את הגישה לאפליקציה.\n" +
                                                                "להעתיק, לתקן, לשנות, להתאים, למסור, להנגיש, לתרגם, להפנות, לבצע הנדסה חוזרת, להמיר קוד בינארי לקוד פתוח, לעשות דה-קומפילציה, או להפריד כל חלק באפליקציה.\n" +
                                                                "להציג לציבור, ליצור יצירות נגזרות, לבצע, להפיץ, לתת רישיון משנה, לעשות כל שימוש מסחרי, למכור, להשכיר, להעביר, להלוות, לעבד, לאסוף, לשלב עם אפליקציה אחרת – של כל חומר הכפוף לזכויות קנייניות של החברה, לרבות קניין רוחני של החברה בכל אופן או בכל אמצעי, אלא אם הדבר הותר במפורש בתנאים ו/או על-פי כל דין החל, המתיר פעולות אלו במפורש. \n" +
                                                                "לעשות כל שימוש באפליקציה לכל מטרה שלא הורשתה במפורש, ללא הסכמה של החברה בכתב ומראש. \n" +
                                                                "למכור, לתת רישיון, או לנצל למטרה מסחרית כלשהי כל שימוש או גישה לאפליקציה. \n" +
                                                                "ליצור מאגר מידע על-ידי הורדה ואחסון שיטתיים של כל או חלק מהתוכן באפליקציה.\n" +
                                                                "להעביר או להנגיש בכל דרך אחרת, בקשר לאפליקציה כל וירוס, “תולעת”, סוס טרויאני, באג, רוגלה, נוזקה, או כל קוד מחשב, קובץ או אשר עשויים להזיק, או נועדו להזיק לפעילות של כל חומרה, אפליקציה, ציוד תקשורת, קוד או רכיב. \n" +
                                                                "להפר אי אלו מתנאי הרישיון.\n"}</Text>
                                                        )}
                                                        {showModalAgreement === 4 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text style={__inlineStyles.s1dn2cyx}>
                                                                    {"מדיניות האחריות הכללית - bizibox לסריקת מסמכים\n" +
                                                                        "[עודכן בתאריך: 29/11/2020]\n" +
                                                                        "\n"
                                                                    }
                                                                </Text>


                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"כאמור בהסכם רישיון שימוש בתוכנת bizibox לסריקת מסמכים, השימוש באפליקציה כפוף בין השאר למדיניות האחריות הכללית של האפליקציה אשר מהווה חלק בלתי נפרד מ”תנאי הרישיון”. ביטויים אשר לא הוגדרו במדיניות זו, תהא להם משמעות הזהה למשמעותם בהסכם.אנא קרא בעיון את ההוראות הבאות:"}</Text>{


                                                                "\n" +
                                                                "אנו עושים מאמצים על מנת להבטיח שהאפליקציה תהייה זמינה עבורך באופן רציף וכי השימוש בה יהיה יעיל ומאובטח ככל הניתן. ככל שתתגלה תקלה הנובעת מהאפליקציה, נפעל לתקנה (יתכן כי באמצעות צד ג'), בכפוף לקבלת הודעת קריאה בסמוך למועד גילוי התקלה ולשיתוף פעולתך בנושא.\n" +
                                                                "עם זאת, השימוש באפליקציה, תלוי בגורמים שאינם בשליטת החברה ולכן איננו מתחייבים שהשימוש בה יהיה ללא תקלות ו/או הפרעות ו/או נקי מפגמים ו/או הגבלות אחרות ("
                                                            }<Text style={__inlineStyles.smmolme}>{"“תקלה”"}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"“תקלות”"}</Text>{


                                                                ") ולכן החברה אינה אחראית להיבטים אלו ולאחרים. אנא שים לב לתקלות אפשריות העלולות להתרחש במסגרת השימוש באפליקציה:\n"
                                                            }<Text style={__inlineStyles.smmolme}>{"זמינות"}</Text>{


                                                                " \n" +
                                                                "יתכן ומעת לעת לא יתאפשר זמנית השימוש באפליקציה בשל תקלה, עדכון, תחזוקה, תיקון ו/או כל פעולה אחרת, שהחברה, לפי שיקול דעתה הבלעדי תנקוט.  \n" +
                                                                "החברה שומרת לעצמה את הזכות לתקן, להרחיב, לשפר, לעדכן, לשדרג, לאבטח, להוסיף תכונות חדשות, להסיר, ו/או לערוך כל התאמה ו/או שינוי אחר באפליקציה, בלא צורך להודיע על כך מראש. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"דיוק וטכנולוגיה"}</Text>{


                                                                "\n" +
                                                                "החברה משקיעה מאמצים רבים בהגנה מפני סיכונים הטמונים בטכנולוגיה ומבצעת מאמצים רבים לנאמנות המידע ביחס לנתוני המקור, אך עם זאת, יתכנו אי-דיוקים במידע לאור גורמים רבים הקשורים בכשלים טכנולוגיים פוטנציאליים הכרוכים בסריקת מסמכים לרבות איכות הצילום, רזולוציית המצלמה וכד'.\n" +
                                                                "החברה אינה בודקת ואינה אחראית לדיוק ו/או לנכונות ו/או לשלמות התיעוד שתבצע והתוצרים שהיועץ הפיננסי שלך יפיק ממסמכים אלו. \n" +
                                                                "הנך מחויב לבדוק את דיוק תיעוד המסמכים הפיננסיים ביחס להשוואתם למסמכי המקור. \n" +
                                                                "החברה אינה מצהירה, בכל צורה כי המסמכים הפיננסיים המקוונים שיופקו באמצעות האפליקציה מדויקים, איכותיים, מקצועיים, נכונים.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"סיכוני אינטרנט"}</Text>{


                                                                " \n" +
                                                                "אנו משקיעים מאמצים רבים בהגנה מפני סיכונים הטמונים באינטרנט לרבות סיכוני סייבר. \n" +
                                                                "עם זאת, אין ביכולתנו ו/או בשליטתנו למנוע לחלוטין את חדירתן ופעולתן של תוכנות מזיקות וגורמים עוינים כגון וירוסים, באגים, רוגלות, או כל קודי מחשב, קבצים או תוכנות אחרות אשר עשויים לבצע תרמיות והונאות מקוונות וכד'.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הגבלת אחריות"}</Text>{


                                                                "\n" +
                                                                "השירותים באפליקציה ניתנים לך “כמות שהם”(“as is”) , ללא כל התחייבות או אחריות מכל סוג שהוא, באופן מפורש או מכללא, לרבות בין השאר, אחריות בנוגע לסחירות, דיוק, אי הפרה של זכויות קניין רוחני, או להתאמה למטרה מסוימת.\n" +
                                                                "הסכמה לתנאי השימוש משמעה שבדקת את האפליקציה על כלל האמור בתנאי השימוש, ומצאת כי האפליקציה מתאימה לצרכיך ולמטרותיך.  \n" +
                                                                "כאמור ולמען הסר ספק, השימושים באפליקציה אינו מהווה ייעוץ כספי, פיננסי, חשבונאי, מיסויי, ייעוץ בהשקעות ו/או כל ייעוץ אחר, ואין בשימוש משום הצעה, שידול ו/או ייעוץ לביצוע כל עסקה, פעולה ו/או קבלת החלטה כלשהי.  \n" +
                                                                "החברה תהיה פטורה מכל אחריות לכל הוצאה, הפסד, נזק ישיר ו/או עקיף, הפסד הכנסה או עסקים, רווח מנוע, פגיעה במוניטין וכיו”ב, שנגרם ו/או אשר עלול להיגרם לך,  ו/או לכל צד ג' אחר בקשר עם ו/או כתוצאה משימוש באפליקציה בעקיפין /או במישרין ו/או בקשר עם תנאי השימוש ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"“פטור מאחריות”"}</Text>{


                                                                "). \n" +
                                                                "פטור מאחריות זה, כולל, בין השאר, אך לא רק, נזק עקב טעות, תקלות ,תפעול שגוי של האפליקציה, תקלות ו/או נזקים הנובעים מצדדים שלישיים להסכם, זמינות ו/או זמני תגובה של המערכות הממוחשבות שלך ו/או של צדדים שלישיים, שיבושים במידע ו/או בנתונים ו/או בקבלתם ו/או באובדנם כתוצאה מתקלות אחרות שאינן בשליטת החברה, ובכלל זה תקלה ו/או חוסר התאמה ו/או דיוק בין הנתונים המקוריים לאלו אשר נקלטו באפליקציה. \n" +
                                                                "החברה מצהירה, כי לא תוכל לספק את רישיון השימוש ללא הגבלת האחריות כאמור לעיל.  \n" +
                                                                "בכל מקרה, שלטענתך, נגרם לך ו/או למי מטעמך נזק בקשר לאפליקציה ו/או למידע ו/או לתנאי השימוש, עליך למסור מיד הודעה בכתב לחברה בליווי כל המידע ו/או החומר הרלבנטיים, ולשתף עמנו פעולה בכל עניין בקשר לכך.\n" +
                                                                "הנך מתחייב/ת בזאת לשפות ולפצות את החברה או מי מטעמה, בגין כל נזק, הוצאה או הפסד, ישיר או עקיף, לרבות הוצאות משפט ושכ”ט עורכי דין, שיגרמו לה בקשר עם הפרת תנאי השימוש, או ביצוע כל פעולה אחרת בניגוד לדין בקשר האפליקציה. \n" +
                                                                "\n" +
                                                                " \n" +
                                                                "\n"}</Text>
                                                        )}

                                                        {showModalAgreement === 6 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text style={__inlineStyles.s1dn2cyx}>
                                                                    {"הסכם רישיון שימוש בתוכנת bizibox לרו\"ח ויועצי מס\n" +
                                                                        "[עודכן בתאריך: 8 מרס, 2021]\n" +
                                                                        "\n"}
                                                                </Text>

                                                                <Text style={__inlineStyles.smmolme}>{"הקדמה"}</Text>{

                                                                "\n" +
                                                                "השימוש בתוכנת  bizibox ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"התוכנה\""}</Text>{


                                                                ") ע\"י רו\"ח ויועצי מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"המשתמש\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"רו\"ח\""}</Text>{


                                                                ") מבית חברת איי-פקט בע\"מ ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"החברה\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אנחנו\""}</Text>{


                                                                "), על השירותים הניתנים ו/או שיינתנו בה ו/או באמצעותה ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"השירותים\""}</Text>{


                                                                ") כפוף גם ל"}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 3,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות הפרטיות"}</Text>
                                                                {", "}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 4,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות האחריות הכללית"}</Text>
                                                                {" ו-"}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 5,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות הקניין הרוחני והשימושים אסורים"}</Text>
                                                                {" של החברה (ביחד יקראו תנאי הסכם רישיון זה ומסמכי המדיניות "
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"\"תנאי הרישיון\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>{


                                                                "). \n" +
                                                                "אישור תנאי הרישיון מהווים את הסכמתך לתוכנם ואת והתחייבותך לפעול בהתאם להם. הינך רשאי לסיים את ההסכם והרישיון בכל רגע נתון באמצעות שליחת הודעה לחברה, זאת ע\"י \"קריאת שרות\" הזמינה בתוכנה ו/או באמצעות משלוח מייל לכתובת service@bizibox.biz. לאחר קבלת הודעה כאמור, החברה תחסום את גישתך לתוכנה ותשמיד כל מידע שנאסף באמצעות התוכנה אודותיך ואודות לקוחותיך ונשמר במערכותיה בהתאם לתנאי ההסכם.  \n" +
                                                                "השימוש בשירותים שלנו כפוף לתנאי הרישיון העדכניים ביותר. עליך לדעת כי תנאי ההסכם ו/או תנאי השימוש עלולים להשתנות ולכן מומלץ לעיין בהם מפעם לפעם, אנו ניידע אותך ונבקש את הסכמתך לכך בעת שינויים מהותיים, ע\"י \"פופ-אפ\" אשר יופיע בעת הכניסה לתוכנה.\n" +
                                                                "האמור בתנאים אלה מתייחס באופן שווה לנשים וגברים, והשימוש בלשון זכר נעשה מטעמי נוחות. כותרות הסעיפים בהסכם זה נועדו לנוחות בלבד, ואין להתחשב בהן בפרשנות תנאי הרישיון. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"רישיון השימוש בתוכנה"}</Text>{


                                                                " \n" +
                                                                "במהלך תקופת ההסכם, בכפוף לכל דין, לנכונות הצהרותיך ומילוי כלל התחייבויותיך על פיו, ובכפוף לתשלום התמורה החודשית כפי שתסוכם בינך לבין החברה, החברה מעניקה לך בזאת רישיון שימוש מוגבל (כלומר, הרישיון ניתן לביטול, בלתי-ייחודי, בלתי ניתן להעברה, ולא ניתן להעניק בו רישיונות-משנה) בתוכנה, יצוין כי הרישיון מוענק למטרת ניהול נתוני רו\"ח ו/או הנתונים הפיננסיים של לקוחותיך אשר בהם אתה מבצע שימוש במסגרת מתן השירות להם ובהתאם להרשאתם המפורשת לעשות זאת (להלן בהתאמה: \"רישיון השימוש\" וה- \"נתונים\"). \n" +
                                                                "מובהר בזאת כי החברה תהיה זכאית להעניק לכל צד שלישי אחר רישיון זהה או דומה לרישיון השימוש לפי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימוש בתוכנה"}</Text>{


                                                                "\n" +
                                                                "באמצעות טכנולוגיית ליקוט, יבוא, עיבוד וקריאה אוטומטית, התוכנה קולטת את הנתונים הפיננסיים של לקוחותיך (לרבות נתוני כרטיסי אשראי וסליקה, הלוואות, פיקדונות, מסגרות אשראי) (בהתאמה : \"הטכנולוגיה\" ו\"הנתונים\"), ובאמצעות רכיב תוכנה המתממשק לתוכנות הנהלת החשבונות ניתן להציג את הנתונים הפיננסיים ביחס ללקוח או לקבוצת לקוחות ב-Dashboard, ולבצע מגוון פעולות ביחס אליהם, בין השאר: איתור מגמות ושינויים בהשוואה לתקופות קודמות, העברת כלל הנתונים אל תוכנות הנהלת החשבונות באופן אוטומטי ומהיר, הצגת דו\"חות חשבונאיים על פי נתוני תוכנות הנה\"ח, ויצירת פקודות יומן אוטומטיות זמניות (לתוכנת הנה\"ח, לחשבוניות ספקים/לקוחות, לתנועות בדפי הבנק). כן התוכנה מהווה ארכיון ממוחשב לכל המסמכים שהועלו אליה ומאפשרת שימושי BI שונים ( להלן, יחדיו: ה\"תוצרי השימוש\" או \"שימושי התוכנה המותרים\"). \n" +
                                                                "יובהר כי חלק מהשירותים יהיו זמינים בעתיד והחברה שומרת לעצמה את הזכות הבלעדית לשנות ו/או לעדכן ו/או להסיר חלק מהשירותים על פי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הרשאת שימוש"}</Text>{


                                                                "\n" +
                                                                "הזנת הנתונים של לקוחותיך בתוכנה והשימוש בהם מותנה בקבלת הרשאה מפורשת לכך. עליך לקבל הרשאה זו מכל לקוח,לפיה הוא מודע ומסכים כי תזין את נתוניו בתוכנה ובהם יעשה שימוש כמפורט במדיניות הפרטיות. על ההרשאה להתקבל בטרם הזנת הנתונים ולהתייחס לאורך כל תקופת שימושך בתוכנה. \n" +
                                                                "בכלל זה עליך להביא לידיעת הלקוח במסגרת קבלת ההרשאה את ההיבטים הבאים: (1) תידרש גישה לנתוני הנהלת החשבונות וכניסה לחשבונות במוסדות הפיננסים. (2) כחלק משימושך בתוכנה תבצע באמצעותה קריאה אוטומטית של הנתונים מהם תפיק תוצרי השימוש. (3) במהלך ו/או במסגרת שימושך בתוכנה יישמר ו/או יבוצע שימוש במידע ע”י החברה בכדי לאפשר למשתמשים את השימוש בתוכנה ואת קבלת השירות מאיתנו, לאפשר לנו לשפר את השירות, להציע שירותים נוספים, לברר ולפעול בכל עניין הנוגע לתנאי שימוש אלו ולמדיניות הפרטיות, לנתח, לחקור ולבקר עניינים נוספים בקשר לתוכנה ו/או לשירותי החברה ו/או ביחס אליך וללקוחותיך. (4) אנו רשאים להסתייע בשירותי צד ג' בנוגע למידע (כגון גוגל ואמזון), והכול כמפורט בתנאי השימוש הכלליים ובמדיניות הפרטיות. (5) הוראות מדיניות הפרטיות חלות על הלקוח מרגע שנתוניו הוכנסו לתוכנה והלקוח מודע לתוכן מדיניות הפרטיות ומסכים לאמור בה. \n" +
                                                                "\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הצהרת המשתמש"}</Text>{


                                                                " \n" +
                                                                "באישורך והסכמתך לתנאי השימוש, יש בכדי להוות את הצהרתך להיבטים הבאים: \n" +
                                                                "\n" +
                                                                "אתה רשאי ומוסמך להתקשר בהסכם זה ולא קיימת כל מניעה חוקית, חוזית או אחרת להתקשרותך בו ו/או בביצוע התחייבויותיך על פיו ו/או ביחס לשימושך בתוכנה. \n" +
                                                                "לא תעשה כל שימוש בלתי מורשה עפ\"י הסכם זה. שימושך בתוכנה יעשה רק לצרכי שימושי התוכנה המותרים כהגדרתם, בהתאם לכל דין לרבות חוק הגנת הפרטיות והתקנות מכוחו וכאמור, לאחר קבלת ההרשאה.\n" +
                                                                "אתה תהייה אחראי כלפי החברה ו/או מי מטעמה לכל נזק, הפסד ו/או הוצאה שיגרמו לחברה ו/או מי מטעמה כתוצאה מדרישה ו/או תביעה של צד ג' כלשהו כתוצאה ממעשה ו/או מחדל שלך המהווה הפרה של הסכם זה, ותשפה את החברה ו/או מי מטעמה בגין כל נזק ו/או הוצאה שייגרמו לה. \n" +
                                                                "אתה מתחייב, לחדול מלהשתמש בתוכנה עבור כל לקוח, שחדל להיות לקוח שלך ו/או שביטל את הסכמתו לגבי המשך השימוש בתוכנה. עליך למסור לנו הודעה במקרה בו הלקוח הפסיק או הגביל את הרשאתו. \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"כללי"}</Text>{


                                                                " \n" +
                                                                "התוכנה מסופקת לך לצורך שיפור תהליכי הנהלת החשבונות וייעול תהליכי העבודה בניהול המשרד ושיפור השירות ללקוחותיך בלבד, ובכל מקרה אינה מיועדת לספק לך או ללקוחותיך שירותי ייעוץ מכל סוג. על כן, השימוש בתוכנה אינו תחליף להפעלת שיקול דעתך העצמאי וכל פעולה ו/או החלטה על בסיס התוכנה היא באחריותך בלבד. \n" +
                                                                "מטעמי אבטחת מידע יידרש שימוש בשם משתמש וסיסמה אישיים של המשתמשים במשרדך, ואתה תנקוט בכל האמצעים הנחוצים לשמירת סודיותם ולאי חשיפתם לצד ג' כלשהו. \n" +
                                                                "תנאי שימוש אלה אינם יוצרים ולא יתפרשו כאילו הם יוצרים יחסי שותפות, מיזם משותף, יחסי עובד-מעסיק, יחסי שליחות או יחסי נותן-מקבל זיכיון בין הצדדים. \n" +
                                                                "סמכות השיפוט הבלעדית לדון בכל מחלוקת ו/או סכסוך בקשר עם תנאי הרישיון תהא נתונה לבית המשפט המוסמך במחוז תל אביב. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"פניה לחברה"}</Text>{


                                                                " \n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאים, הינך מוזמן לפנות אלינו ע\"י קריאת שרות דרך התוכנה,ב\"צור קשר\" באתר החברה https://www.bizibox.biz ובאמצעות דואר אלקטרוני בכתובת: service@bizibox.biz, אנו נעשה את מירב המאמצים לחזור אליך תוך זמן סביר. \n" +
                                                                "קראתי והבנתי את תנאי ההסכם ואני מסכימ/ה לכל התנאים המפורטים בהם.\n"}
                                                            </Text>
                                                        )}

                                                    </ScrollView>
                                                </View>
                                            </Fragment>
                                        )}


                                        {(showModalAgreement === 1 || showModalAgreement === 2 || showModalAgreement === 8) && (
                                            <View style={__inlineStyles.sh99u01}>
                                                <View style={__inlineStyles.s1nqzazw}>
                                                    <CheckBox
                                                        activeOpacity={1}
                                                        Component={TouchableWithoutFeedback}
                                                        onPress={() =>  this.setState({appAgreementConfirmation: !this.state.appAgreementConfirmation ? new Date(Date.now()).toISOString() : false})}
                                                        containerStyle={{
                                                            backgroundColor: "transparent",
                                                            left: 0,
                                                            top: 0,
                                                            margin: 0,
                                                            padding: 0,
                                                            borderWidth: 0,
                                                            right: 0,
                                                            width: "100%",
                                                            marginRight: -2,
                                                        }}
                                                        textStyle={{
                                                            fontSize: sp(15),
                                                            top: 0,
                                                            color: "#022258",
                                                            fontWeight: "normal",
                                                            textAlign: "right",
                                                            fontFamily: fonts.regular,
                                                            right: 0,
                                                            left: 0,
                                                            marginRight: 5,
                                                            margin: 0,
                                                            padding: 0,
                                                        }}
                                                        fontFamily={fonts.regular}
                                                        right
                                                        checkedColor="#022258"
                                                        uncheckedColor="#022258"
                                                        iconType="material-community"
                                                        checkedIcon="checkbox-marked"
                                                        uncheckedIcon="checkbox-blank-outline"
                                                        size={24}
                                                        iconRight
                                                        title={<View style={__inlineStyles.sq57r0m}>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>{"קראתי והבנתי את"}</Text>
                                                                <Text>{" "}</Text>
                                                                <Text
                                                                    onPress={() => {
                                                                        Linking.canOpenURL("https://bizibox.biz/terms-of-use-scanning-app/")
                                                                            .then(s => {
                                                                                if (s) {
                                                                                    Linking.openURL("https://bizibox.biz/terms-of-use-scanning-app/");
                                                                                }
                                                                            });

                                                                        // this.setState({
                                                                        //     showModalAgreement: 2,
                                                                        // })
                                                                        // this.updateAgreementConfirmation(null, null, true)
                                                                    }}
                                                                    style={{
                                                                        fontSize: sp(15),
                                                                        color: "#038ed6",
                                                                        fontFamily: fonts.regular,
                                                                    }}>{"הסכם שימוש"}</Text>
                                                                <Text>{" "}</Text>
                                                                <Text
                                                                    onPress={() => {
                                                                        Linking.canOpenURL("https://bizibox.biz/privacy-policy-scanning-app/")
                                                                            .then(s => {
                                                                                if (s) {
                                                                                    Linking.openURL("https://bizibox.biz/privacy-policy-scanning-app/");
                                                                                }
                                                                            });
                                                                        // this.setState({
                                                                        //     showModalAgreement: 8,
                                                                        // })
                                                                        // this.updateAgreementConfirmation(null, null, true)
                                                                    }}
                                                                    style={{
                                                                        fontSize: sp(15),
                                                                        color: "#038ed6",
                                                                        fontFamily: fonts.regular,
                                                                    }}>{"ומדיניות פרטיות"}</Text>
                                                            </View>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>ואני מסכימ/ה לכל התנאים המפורטים בהם</Text>
                                                            </View>
                                                        </View>}
                                                        checked={this.state.appAgreementConfirmation !== false}
                                                    />
                                                </View>
                                                <View style={__inlineStyles.s1nqzbsb}>
                                                    <CheckBox
                                                        activeOpacity={1}
                                                        Component={TouchableWithoutFeedback}
                                                        onPress={() => this.setState({sendMarketingInformation: !this.state.sendMarketingInformation ? new Date(Date.now()).toISOString() : false})}
                                                        containerStyle={{
                                                            backgroundColor: "transparent",
                                                            left: 0,
                                                            top: 0,
                                                            margin: 0,
                                                            padding: 0,
                                                            borderWidth: 0,
                                                            right: 0,
                                                            width: "100%",
                                                            marginRight: -2,
                                                        }}
                                                        textStyle={{
                                                            fontSize: sp(15),
                                                            top: 0,
                                                            color: "#022258",
                                                            fontWeight: "normal",
                                                            textAlign: "right",
                                                            fontFamily: fonts.regular,
                                                            right: 0,
                                                            left: 0,
                                                            marginRight: 5,
                                                            margin: 0,
                                                            padding: 0,
                                                        }}
                                                        fontFamily={fonts.regular}
                                                        right
                                                        checkedColor="#022258"
                                                        uncheckedColor="#022258"
                                                        iconType="material-community"
                                                        checkedIcon="checkbox-marked"
                                                        uncheckedIcon="checkbox-blank-outline"
                                                        size={24}
                                                        iconRight
                                                        title={<View style={__inlineStyles.s114xqgy}>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>אשמח לקבל עדכונים על המוצרים</Text>
                                                            </View>
                                                        </View>}
                                                        checked={this.state.sendMarketingInformation !== false}
                                                    />
                                                </View>
                                                <View style={__inlineStyles.s1dc8mkm}>
                                                    <Button
                                                        onPress={() => {
                                                            AsyncStorage.setItem("hide_showModalAgreement", "true").then(() => {

                                                            });
                                                            this.setState({
                                                                showModalAgreement: false,
                                                            }, ()=>{
                                                                this.updateAgreementConfirmation(this.state.appAgreementConfirmation, this.state.sendMarketingInformation, false);
                                                            });
                                                        }}
                                                        disabled={this.state.appAgreementConfirmation === false}
                                                        buttonStyle={{
                                                            width: 201,
                                                            height: 36,
                                                            backgroundColor: "#022258",
                                                            borderRadius: 5,
                                                        }}
                                                        title={<View style={__inlineStyles.s2eyadf}><Text style={{
                                                            color: "#ffffff",
                                                            fontSize: sp(18),
                                                            lineHeight: sp(18),
                                                            fontFamily: fonts.regular,
                                                            textAlign: "center",
                                                        }}>אישור</Text></View>}
                                                    />
                                                </View>
                                            </View>
                                        )}


                                    </Fragment>
                                </View>
                            </View>
                        </Animated.View>
                    </Modal>
                )}

                {(globalParams && globalParams.currentCompanySelected && globalParams.currentCompanySelected.METZALEM) && (globalParams.currentCompanySelected.METZALEM === 1 || (globalParams.currentCompanySelected.METZALEM === 2 && showModalAgreementMETZALEM2 === true)) && (showModalAgreement !== false) && (
                    <Modal
                        animationType="fade"
                        transparent
                        visible={true}>
                        <Animated.View style={__inlineStyles.s1awyglj}>
                            <View
                                style={__inlineStyles.s18aey55}/>
                            <View style={{
                                marginTop: showModalAgreement === 1 ? 130 : 50,
                                width: 680 / 2,
                                height: showModalAgreement === 1 ? (630 / 2) : (Dimensions.get("window").height - 100),
                                backgroundColor: "#ffffff",
                                borderRadius: 5,
                                zIndex: 10,
                                shadowColor: "#a0a0a0",
                                shadowOffset: {
                                    width: 0,
                                    height: 0,
                                },
                                shadowOpacity: 0.8,
                                shadowRadius: 4,
                                elevation: 33,
                                paddingHorizontal: 0,
                                paddingVertical: 0,
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "flex-start",
                            }}>
                                <View style={{
                                    marginHorizontal: 5,
                                    marginVertical: 0,
                                    flex: 1,
                                    width: "100%",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: (showModalAgreement !== 1 && (showModalAgreement === 2 || showModalAgreement === 8)) ? "space-between" : "flex-start",
                                }}>
                                    {showModalAgreement === 1 && (
                                        <Fragment>
                                            {globalParams.ocrPilot === 2 ? (
                                                <TouchableOpacity
                                                    style={__inlineStyles.s1swzwc2}
                                                    onPress={this.closeModalAgreement}>
                                                    <Icon
                                                        name="close"
                                                        type="material-community"
                                                        size={25}
                                                        color={"#022258"}
                                                    />
                                                </TouchableOpacity>
                                            ) : (
                                                <View style={__inlineStyles.sxgo5z}/>
                                            )}
                                        </Fragment>
                                    )}

                                    {showModalAgreement !== 1 && (
                                        <Fragment>
                                            <View style={__inlineStyles.s45m0u0}>
                                                <TouchableOpacity
                                                    hitSlop={{
                                                        top: 10,
                                                        bottom: 10,
                                                        left: 10,
                                                        right: 10,
                                                    }}
                                                    onPress={this.backToAgreement}
                                                    style={__inlineStyles.s1smyam4}>
                                                    <Icon
                                                        name="chevron-small-right"
                                                        type="entypo"
                                                        size={36}
                                                        color={"#022258"}
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                        </Fragment>
                                    )}


                                    <Fragment>
                                        {showModalAgreement === 1 && (
                                            <Fragment>
                                                <Text
                                                    style={{
                                                        marginTop: 0,
                                                        color: "#022258",
                                                        fontSize: sp(17.5),
                                                        textAlign: "center",
                                                        fontFamily: fonts.bold,
                                                    }}>{"אנו מברכים אותך לרגל הצטרפותך\n" +
                                                    "לשירות bizibox לרואה חשבון "}</Text>

                                                <Text
                                                    style={{
                                                        color: "#022258",
                                                        fontSize: sp(17),
                                                        lineHeight: 22.5,
                                                        textAlign: "center",
                                                        marginBottom: 25,
                                                        fontFamily: fonts.semiBold,
                                                    }}>{"שיאפשר לך לשלוח צילומי מסמכים\n" +
                                                    "לתוכנת הנה\"ח ישירות מהטלפון הנייד"}</Text>
                                            </Fragment>
                                        )}
                                        {showModalAgreement !== 1 && (
                                            <Fragment>
                                                <View style={{
                                                    height: (Dimensions.get("window").height - 100) - ((showModalAgreement === 2 || showModalAgreement === 8) ? 220 : 50),
                                                    width: "97%",
                                                }}>
                                                    <ScrollView
                                                        ref={ref => {
                                                            this.listView = ref;
                                                        }}
                                                        onContentSizeChange={() => {
                                                            this.listView.scrollTo({y: 0});
                                                        }}
                                                        keyboardShouldPersistTaps="always"
                                                        style={__inlineStyles.sxiz9cz}
                                                        contentContainerStyle={{
                                                            marginHorizontal: 15,
                                                            marginTop: 10,
                                                            paddingBottom: 10,
                                                        }}
                                                    >
                                                        {showModalAgreement === 2 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"הסכם רישיון שימוש bizibox  לסריקת מסמכים  \n" +
                                                                    "[עודכן בתאריך: 8 מרס, 2021]\n"
                                                                }</Text>

                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"\"הקדמה\""}</Text>{
                                                                "\n" +
                                                                "חברת איי-פקט בע\"מ ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"החברה\""}</Text>{

                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אנחנו\""}</Text>{

                                                                "), מאפשרת למשתמש (כהגדרתו מטה) לסרוק מסמכים באמצעות \"bizibox לסריקת מסמכים\" אשר זמינה למשתמש הן בפורטל האינטרנטי של החברה  והן ביישומון (ביחד, יקראו הפורטל האינטרנטי והיישומון "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"האפליקציה\""}</Text>{

                                                                ").\n"}
                                                                <Text>{"השימוש באפליקציה והשירותים הניתנים ו/או שיינתנו בה ו/או באמצעותה כפופים גם "}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 3,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"למדיניות הפרטיות"}</Text>
                                                                    {", "}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 4,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"מדיניות האחריות הכללית"}</Text>
                                                                    {
                                                                        " ו-"}
                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 5,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"מדיניות הקניין הרוחני והשימושים אסורים"}</Text>
                                                                    {
                                                                        " של החברה ו"}

                                                                    <Text
                                                                        onPress={() => {
                                                                            this.setState({
                                                                                showModalAgreement: 6,
                                                                            });
                                                                        }}
                                                                        style={__inlineStyles.sd4wuv8}>{"הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס"}</Text>
                                                                    {" (ביחד יקראו תנאי הסכם רישיון זה, מסמכי המדיניות והסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס "
                                                                    }<Text
                                                                        style={__inlineStyles.smmolme}>{"\"תנאי הרישיון\""}</Text>{
                                                                        " או "
                                                                    }<Text
                                                                        style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>{

                                                                        "). \n"}
                                                                </Text>

                                                                {"אישור תנאי הרישיון מהווים את הסכמתך ומודעותך לתוכנם וכן את והתחייבותך לפעול בהתאם ובכפוף להם. \n" +
                                                                    "הינך רשאי לסיים את ההסכם בכל רגע נתון וזאת באמצעות שליחת הודעה לחברה בכתובת service@bizibox.biz לאחר קבלת הודעתך, החברה תחסום את גישתך לאפליקציה באופן מידי. \n" +
                                                                    "עליך לדעת כי תנאי הרישיון עלולים להשתנות. אנו ניידע אותך ונבקש את הסכמתך לכך בעת שינויים מהותיים בהסכם ע\"י \"פופ-אפ\" אשר יופיע בעת הכניסה לאפליקציה.\n" +
                                                                    "האמור בתנאים אלה מתייחס באופן שווה לנשים וגברים, והשימוש בלשון זכר נעשה מטעמי נוחות. כותרות הסעיפים בהסכם זה נועדו לנוחות בלבד, ואין להתחשב בהן בפרשנות תנאי הרישיון. \n"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"מי רשאי להשתמש באפליקציה"}</Text>{
                                                                "\n" +
                                                                "לתשומת ליבך כי השימוש באפליקציה מוגבל אך ורק למשתמש אשר נתן את הרשאתו המפורשת לרו\"ח ו/או יועץ המס שלו ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"רו\"ח\""}</Text>{

                                                                ") לעשות שימוש בתוכנת bizibox לרו\"ח ויועצי מס לצורך מתן שירותי הנהלת חשבונות וייעוץ מס עבורו ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{

                                                                " או "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"המשתמש\""}</Text>{

                                                                "). בכך, המשתמש והשימוש בנתוניו כפוף לתנאי הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הסכם רו\"ח\""}</Text>{

                                                                "). במידה ואינך מסכים לשימוש כאמור, נא הודע לנו מידית על כך באמצעות שליחת הודעה לחברה בכתובת service@bizibox.biz. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"רישיון השימוש באפליקציה"}</Text>{

                                                                " \n" +
                                                                "במהלך תקופת ההסכם, בכפוף לכל דין, לנכונות הצהרותיך ומילוי כלל התחייבויותיך על פיו, החברה מעניקה לך בזאת רישיון שימוש מוגבל (כלומר, הרישיון ניתן לביטול, בלתי-ייחודי, בלתי ניתן להעברה, ולא ניתן להעניק בו רישיונות-משנה) באפליקציה ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הרישיון\""}</Text>{
                                                                " או "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"רישיון השימוש\""}</Text>{

                                                                ").\n" +
                                                                "מובהר בזאת כי החברה תהיה זכאית להעניק לכל צד שלישי אחר רישיון זהה או דומה לרישיון השימוש לפי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"השימוש באפליקציה"}</Text>{

                                                                "\n" +
                                                                "באמצעות האפליקציה תוכל לסרוק מסמכים כגון קבלות, חשבוניות, צילומי צ'קים וכד' ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מסמכים פיננסיים\""}</Text>{

                                                                "), לרכז אותם בארכיון פיננסי ייעודי ולהעבירם באופן מקוון לרוה\"ח או יועץ המס שלך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הצהרת המשתמש"}</Text>{

                                                                " \n" +
                                                                "באישורך והסכמתך לתנאי הרישיון, יש בכדי להוות את הצהרתך להיבטים הבאים: \n" +
                                                                "קראת את הסכם המייצגים, אתה מודע לתנאיו ואתה מעניק בזאת הרשאת שימוש בנתוניך כמפורט בו וכנדרש כתנאי סף בהסכם זה.\n" +
                                                                "לא קיימת כל מניעה חוקית, חוזית או אחרת להתקשרותך בתנאי הרישיון ו/או בביצוע התחייבויותיך על פיהם ו/או ביחס לשימושך באפליקציה. \n" +
                                                                "שימושך באפליקציה יעשה בכפוף לאמור בתנאי הרישיון ובהתאם לכל דין (לרבות חוק הגנת הפרטיות והתקנות מכוחו).\n"
                                                            }<Text style={__inlineStyles.smmolme}>{"כללי"}</Text>{
                                                                " \n" +
                                                                "מטעמי אבטחת מידע נדרש כי שימושך באפליקציה יעשה בשם משתמש וסיסמה אישיים. \n" +
                                                                "השימוש באפליקציה אינו תחליף להפעלת שיקול דעתך העצמאי. יובהר כי אין לראות בהענקת הרישיון בכדי לספק לך או לצד ג' ייעוץ מכל סוג. \n" +
                                                                "תנאי השימוש אינם יוצרים ולא יתפרשו כאילו הם יוצרים יחסי שותפות, מיזם משותף, יחסי עובד-מעסיק, יחסי שליחות או יחסי נותן-מקבל זיכיון בין הצדדים. \n" +
                                                                "סמכות השיפוט הבלעדית לדון בכל מחלוקת ו/או סכסוך בקשר עם תנאי הרישיון תהא נתונה לבית המשפט המוסמך במחוז תל אביב. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"פניה לחברה"}</Text>{

                                                                " \n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאי השימוש, הינך מוזמן לפנות אלינו באמצעות דואר אלקטרוני בכתובת: service@bizibox.biz  או בצור קשר דרך אתר החברה https://www.bizibox.biz."}
                                                            </Text>
                                                        )}

                                                        {(showModalAgreement === 3 || showModalAgreement === 8) && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"מדיניות הפרטיות - אפליקציה לסריקת מסמכים (\"המדיניות\")\n" +
                                                                    "[עודכן בתאריך: 8 מרס, 2021]\n"}
                                                                </Text>
                                                                {"כאמור בהסכם רישיון שימוש באפליקציה לסריקת מסמכים ("}
                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>
                                                                {" ו"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"\"האפליקציה\""}</Text>{


                                                                " בהתאמה), השימוש באפליקציה כפוף בין השאר למדיניות הפרטיות, אשר מהווה חלק בלתי נפרד מההסכם. ביטויים אשר לא הוגדרו במדיניות הפרטיות, תהא להם משמעות הזהה למשמעותם בהסכם, לרבות הסכם רישיון השימוש בתוכנת bizibox לרו\"ח ויועצי מס (להלן יוגדר במדיניות פרטיות זו כ"

                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הסכם רו\"ח\""}</Text>{

                                                                ").\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"על מי חלה המדיניות?"}</Text>{


                                                                "\n" +
                                                                "מדיניות זו חלה  על משתמשים אשר נתנו הרשאתם המפורשת לרו\"ח ו/או יועצי המס לעשות שימוש בתוכנת bizibox לרו\"ח ויועצי מס (להלן תוגדר במדיניות פרטיות זו כ"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"תוכנת רו\"ח\""}</Text>{


                                                                ") לצורך מתן שירותי הנהלת חשבונות וייעוץ מס להם (להלן: "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{


                                                                "). \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"הסכמה"}</Text>{


                                                                " \n" +
                                                                "מדיניות הפרטיות המפורטת במסמך זה מהווה הסכם משפטי מחייב ואכיף בינך לבין החברה. לפיכך, הנך מתבקש לקרוא אותה בקפידה רבה. \n" +
                                                                "בעצם השימוש המבוצע בנתוניך באפליקציה, בין אם על ידך ובין אם ע\"י משתמש לו סיפקת את נתוניך לרבות רו\"ח ו/או יועץ מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מורשה מטעמך\""}</Text>{


                                                                "), הינך מצהיר כי קראת והבנת את מדיניות הפרטיות, כי ניתנה לך האפשרות לעיין בה, וכי הינך מסכים לכל התנאים המפורטים בה. \n" +
                                                                "אם אינך מסכים לאי אילו מהתנאים המפורטים להלן, הנך מחויב, באופן מידי, להימנע מכניסה ו/או מכל שימוש באפליקציה בכל אופן ו/או להודיע זאת למורשה מטעמך. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"איזה מידע אנחנו רשאים לאסוף במסגרת המידע המוזן לאפליקציה?"}</Text>{


                                                                " \n" +
                                                                "הסוג הראשון של מידע שהחברה אוספת הנו מידע אנונימי ואינו מזהה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מידע לא אישי\""}</Text>{


                                                                "). \n" +
                                                                "מידע לא אישי הוא כל מידע גלוי אשר זמין לחברה בשעה שתשתמש באפליקציה, ואינו מאפשר את זיהויך. \n" +
                                                                "מידע לא אישי, כולל מידע אנונימי, טכני וכן מידע שנאסף אודות התנהגות המשתמש באפליקציה, ועשוי לכלול, בין היתר, את פעילותו באפליקציה, את זהות מערכת ההפעלה, זרם הקשות (click-stream), רזולוציית מסך המכשיר ממנו מתבצעת הגישה לאפליקציה וכיוצ\"ב. \n" +
                                                                "הסוג השני של מידע שהחברה אוספת הנו מידע אישי מזהה. ככלל, בהסכמתך למדיניות זו, אתה מאשר לנו להשתמש בכל הנתונים והמידע אשר בהם אתה ו/או מורשה מטעמך ביצע/ת בהם שימוש מכל סוג (כהגדרתם בהסכם רו\"ח), הן במסגרת ה\"שימוש באפליקציה\" ובפורטל (ר' פירוט בהסכם) והן במסגרת \"רישיון השימוש בתוכנה\" ו\"השימוש בתוכנה\" (ר' פירוט בהסכם רו\"ח) (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מידע אישי\""}</Text>{


                                                                "). אינך מחויב למסור מידע אישי. \n" +
                                                                "המידע האישי, מאפשר לחברה לזהות באופן אישי את המשתמש ו/או את מושא הנתונים ובדרך כלל נושא אופי פרטי או רגיש. \n" +
                                                                "המשתמש מספק באופן אוטומטי בהתאם לרשת או למכשיר בהם מבוצע השימוש. מידע זה נאסף בין השאר על מנת לשפר את חוויית המשתמשים ולמטרות אבטחה. \n" +
                                                                "בנוסף, אנו אוספים מידע אישי הנמסר על-ידי המשתמש באופן מודע ומרצונו החופשי במהלך השימוש באפליקציה. מידע זה כולל בין היתר מידע המצוי ב\"מסמכים פיננסיים\" (כהגדרתם בהסכם), את ה\"נתונים\" (כהגדרתם בהסכם רו\"ח), וכן כל מידע המתקבל עם ו/או עקב השימוש באפליקציה ו/או באמצעות תוכנת רו\"ח ,וכן כל תוצר שהופק באמצעותן. \n" +
                                                                "כחלק מהשימוש באפליקציה, כל משתמש נדרש בפתיחת חשבון אישי. המידע להלן נאסף במסגרת פתיחת החשבון: (א) כתובת דואר-אלקטרוני; (ב) שם מלא; (ג) מספר ח.פ./ע.מ.(במידה ומדובר בעוסק מורשה); (ד) פרטי חשבון בנק ו/או כרטיסי אשראי; (ה) מספר טלפון סלולארי; (ו) שם משתמש וסיסמת כניסה לפורטל ו/או לאפליקציה; (ז) פרטי אמצעי תשלום (המידע נאסף על-ידי ספקי שירותי סליקה כמפורט להלן); ו- (ח) כל הפרמטרים הנדרשים להתחברות לכל מקורות המידע הפיננסי אשר ברשות המשתמש ו/או מורשה מטעמו אשר ברצונו לקשר לאפליקציה ו/או לתוכנה, לרבות שמות המשתמש והסיסמאות הרלוונטיות לכל אחד ממקורות המידע הפיננסי.\n" +
                                                                "המידע האישי שמסרת לחברה יישמר במאגר המידע המאובטח של החברה והגישה אליו תהיה מוגבלת בלבד. כמו כן, מידע אודות שימושים ספציפיים שביצעת באפליקציה, ייאסף אף הוא וייחשב כחלק מה-\"מידע האישי\" כאמור לעיל.\n" +
                                                                "כאמור בהסכם, באמצעות האפליקציה תוכל לסרוק מסמכים פיננסיים, לרכז אותם בארכיון פיננסי ייעודי ולהעבירם באופן מקוון לרוה\"ח או יועץ המס שלך. ע\"מ שתוכל לבצע את השימוש באפליקציה, עליך לתת לנו הרשאת גישה למכשיר בו מותקנת האפליקציה:\n" +
                                                                "הרשאה לקבלת Push Notifications  - הרשאה זאת מתבקשת על מנת שהמשתמש יוכל לקבל התראות \"דחיפה\", (ר' פירוט מטה).\n" +
                                                                "הרשאת גישה למצלמת המכשיר וגישה לגלריית  התמונות, והתקני אחסון וזיכרון במכשיר - הרשאה זאת מתבקשת עבור אפליקציית סריקת המסמכים הפיננסיים ישירות ממכשירך.\n" +
                                                                "(להלן יחדיו: "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"המידע\""}</Text>{


                                                                ")\n" +
                                                                "הנך מסכים ומצהיר בזאת שהמידע האישי שהינך מספק לנו, בין אם ישירות ובין אם ע\"י מורשה מטעמך, נמסר מרצונך החופשי, על מנת שנוכל לספק עבורך את שירותי האפליקציה וכן הינך מסכים כי נשמור את המידע שסיפקת לנו במאגר מידע (אשר יתכן ויירשם בהתאם לדרישות הדין). \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימוש במידע"}</Text>{


                                                                "\n" +
                                                                "אנו נשתמש במידע האישי שמסרת ו/או במידע הסטטיסטי שנאסף אצלנו לצורך אספקת שירותים, לצורך שינוי ושיפור התכנים, כך שיתאימו לאופי המשתמש, לרבות להעדפותיך ממש, כפי שמשתקף מניתוח המידע הסטטיסטי שנאסף בחברה לגבי הרגלי השימוש באפליקציה.\n" +
                                                                "המידע שנאסוף, לרבות באמצעות השימוש בקבצי 'עוגיות' (ראה בהמשך), עשוי לזהות אותך בכל פעם שתיכנס לאפליקציה וכך לייתר את הצורך בהזנת שם המשתמש והסיסמא בכניסותיך החוזרות לאפליקציה.\n" +
                                                                "אנו נשתמש במידע האישי שמסרת על מנת ליצור איתך קשר בעת הצורך, ו/או, במידה ונתת את הסכמתך לכך ע\"י סימון V בתיבה המיועדת לכך, לשלוח אליך מדי פעם פרסומות ו/או הודעות באמצעות דואר אלקטרוני לפי הפרטים שמסרת בעת הרישום, ובהם עדכונים על מבצעים שונים באפליקציה, חידושים בשירותים הניתנים, שוברי הנחה, הודעות ו/או פרסומות שונות, בין מטעם החברה ובין מטעם צדדים שלישיים (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"דברי פרסומת\""}</Text>{


                                                                "). \n" +
                                                                "סימון ה-V בתיבה המיועדת לכך, כמו גם המשך השימוש שלך באפליקציה והסכמתך לכללי מדיניות זו מהווים הסכמה לקבלת דברי פרסומת בהתאם להוראות סעיף 30א לחוק התקשורת (בזק ושירותים), התשמ\"ב–1982. לתשומת לבך כי, בכפוף להוראות הדין, בכל עת תוכל לבחור לחדול מלקבל הודעות דברי פרסומת כאמור על-ידי מחיקת פרטיך מרשימת הדיוור של האפליקציה. זאת, באמצעות משלוח בקשה להסרה מרשימת הדיוור ע\"י לחיצה על \"הסר\" בגוף ההודעה מרגע בו הסכמה זו ניתנת, כל חומר שנשלח אליך מטעם החברה לא יחשב כספאם מכל סוג ומין אשר מהווה או יש בו כדי להוות הפרה של חוק הספאם. \n" +
                                                                "\n" +
                                                                "אנו נשתמש במידע הסטטיסטי שנאסף ו/או נאגר אצלנו לצרכינו הפנימיים, לרבות על מנת לדאוג לתפעול האפליקציה ופיתוחה, לשיפור המבנה שלה, השירותים הניתנים בה וכד'. לשם כך, עשויים אנו להסתייע בצדדים שלישיים לצורך איסוף וניתוח המידע הסטטיסטי והאנונימי כדי ללמוד על הרגלי השימוש שלך ושל יתר משתמשי האפליקציה באופן שלא יזהה אותך ו/או את יתר המשתמשים באופן אישי. \n" +
                                                                "אנו נשתמש במידע שמסרת או במידע שנאסף אצלנו לכל מטרה אחרת בקשר עם אספקת השירותים המוצעים באפליקציה, לרבות כל מטרה המפורטת במדיניות זו ו/או בתנאי השימוש.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"איסוף מידע לצרכים סטטיסטיים"}</Text>{


                                                                "\n" +
                                                                "החברה נעזרת בחברות שונות המספקות לה ניתוחים סטטיסטיים אודות השימוש באפליקציה. החברות אוספות ומנתחות מידע על היקף השימוש באפליקציה, תדירות השימוש בהם, מקורות הגישה של המשתמשים אליהם וכיוצא בזה. המידע הנאסף הוא סטטיסטי במהותו, הוא איננו מזהה אותך אישית והוא נועד לצרכי ניתוח, מחקר ובקרה.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"מסירת מידע ואיסוף המידע"}</Text>{


                                                                "\n" +
                                                                "המידע שמסרת לחברה ישמר במאגר המידע של החברה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"מאגר המידע\""}</Text>{


                                                                "). \n" +
                                                                "בעת מסירת המידע האישי לחברה, עליך להקפיד למסור פרטים נכונים, מלאים ולא שגויים או מסולפים. ככל שיחולו שינויים במידע האישי אותו מסרת בעת הרישום, תתבקש לעדכן את הנתונים בחשבון המשתמש שלך באפליקציה. \n" +
                                                                "המידע הסטטיסטי הנאסף בעת השימוש באפליקציה על-ידינו מכיל רק את המידע הנחוץ לנו לצורך מתן השירותים ושיפורם. אנו נעשה במידע זה שימוש בכפוף למדיניות הפרטיות המפורטת להלן ובהתאם להוראות חוק הגנת הפרטיות, התשמ\"א–1981 (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"חוק הגנת הפרטיות\""}</Text>{


                                                                "). \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"מידע אישי"}</Text>{


                                                                " – החברה לא תעביר לצדדים שלישיים את המידע האישי אלא באחד המקרים המפורטים להלן: \n" +
                                                                "במידה והחברה ביקשה את רשותך, ואת/ה נתת את הסכמתך המפורשת לכך;\n" +
                                                                "במקרה שתפר את ההסכם;\n" +
                                                                "במידה ויתקבל צו מבית משפט או מכל ערכאה מוסמכת אחרת, המורה לחברה למסור את פרטיך או המידע האישי אודותיך לידי בית המשפט או הערכאה האחרת או לידי צד שלישי כלשהו; \n" +
                                                                "במקרה של מחלוקת משפטית בינך לבין החברה שתחייב את חשיפת פרטיך;\n" +
                                                                "בכל מקרה שהחברה תסבור, כי מסירת המידע נחוצה כדי למנוע נזק חמור לגופך או לרכושך או לגופו או לרכושו של צד שלישי;\n" +
                                                                "החברה תהיה רשאית להעביר את פרטיך והמידע שנאסף בעקבות השימוש שעשית באפליקציה לחברות אחרות הקשורות לחברה, ובלבד שהן תשתמשנה במידע זה רק על-פי הוראות מדיניות פרטיות זו;\n" +
                                                                "במקרה שהחברה תתמזג עם גוף אחר או תמזג את פעילותיה עם פעילותו של צד שלישי - היא תהיה זכאית להעביר לתאגיד החדש העתק מן המידע שנאגר אודותיך או כל מידע סטטיסטי שבידיה, ובלבד שתאגיד זה יקבל על עצמו את הוראות מדיניות פרטיות זו.\n" +
                                                                "במידה ומסירת המידע האישי הינה לעובדים המוסמכים של החברה ו/או לשלוחים מטעמה ו/או לפועלים מטעמה, והיא במידה הנדרשת והחיונית לצורך אספקת השירותים ותפעול הפורטל ו/או האפליקציה; \n" +
                                                                "במידה ומסירת המידע נעשית עפ\"י דין.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"מידע סטטיסטי"}</Text>{


                                                                " – החברה עשויה להעביר מידע סטטיסטי, בתמורה או שלא בתמורה, לצדדים שלישיים המצויים איתם בקשרים עסקיים או אחרים, לרבות חברות העוסקות בניתוח מידע סטטיסטי אנונימי כאמור לצורך שיפור השירותים המוצעים באפליקציה, לפי שיקול דעתם הבלעדי של החברה.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"עוגיות\" (Cookies) ואחסון מקומי"}</Text>{


                                                                "\n" +
                                                                "בשעת השימוש באפליקציה, החברה או צדדים שלישיים עשויים להשתמש בטכנולוגיה אשר מקובלת בתעשייה ומוכרת כ\"עוגיות\" ו-Flash (או טכנולוגיות דומות), המאחסנת מידע מסוים במכשיר של המשתמש, מאפשרת לחברה להפעיל מאפיינים מסוימים באופן אוטומטי, ומשפרת את חווית השימוש של המשתמש בשירותי החברה. \n" +
                                                                "העוגיות נדרשות בין השאר לצורך תפעול האפליקציה באופן שוטף, ובכלל זה, בכדי לאסוף נתונים אודות הרגלי השימוש באפליקציה ולזהות דפוסי משתמשים, לאימות פרטים, להתאמת להעדפותיך האישיות ולצרכי אבטחת מידע.\n" +
                                                                "עוגיות ניתנות למחיקה.  עם זאת, יש לשים לב כי אם המשתמש ימחק את העוגיות או לא יאפשר את אחסונן, או אם ישנה את המאפיינים של Flash, החוויה המקוונת של המשתמש עלולה להיות מוגבלת.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"זכות עיון במידע"}</Text>{


                                                                "\n" +
                                                                "על-פי חוק הגנת הפרטיות, כל אדם זכאי לעיין בעצמו, או על-ידי בא-כוחו שהרשהו בכתב או על-ידי אפוטרופוסו, במידע שעליו המוחזק במאגר מידע. אדם שעיין במידע שעליו ומצא כי אינו נכון, שלם, ברור או מעודכן, רשאי לפנות לבעל מאגר המידע בבקשה לתקן את המידע או למוחקו. אם בעל המאגר סירב למלא בקשה זו, עליו להודיע על כך למבקש באופן ובדרך שנקבעו בתקנות. על סירובו של בעל מאגר מידע לאפשר עיון ועל הודעת סירוב לתקן או למחוק מידע, רשאי מבקש המידע לערער לפני בית משפט השלום באופן ובדרך שנקבעו בתקנות.\n" +
                                                                "בנוסף, אם המידע שבמאגרי החברה משמש לצורך פניה אישית אליך, בהתבסס על השתייכותך לקבוצת אוכלוסין, שנקבעה על-פי איפיון אחד או יותר של בני אדם ששמותיהם כלולים במאגר (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"פניה בהצעה מסחרית\""}</Text>{


                                                                "), כי אז אתה זכאי על-פי חוק הגנת הפרטיות, לדרוש בכתב שהמידע המתייחס אליך יימחק ממאגר המידע. החברה תימחק במקרה זה מידע הדרוש לה רק כדי לפנות אליך בהצעות מסחריות כאמור לעיל. מידע הדרוש להחברה לשם ניהול עסקיה - לרבות תיעוד פעולות מסחריות ואחרות שביצעת באפליקציה - יוסיף להישמר בהחברה על-פי דין, אך לא ישמש עוד לצורך פניות אליך. אם בתוך 30 יום לא תקבל הודעה כי המידע שנתבקשה החברה למחוק אכן נמחק על-פי סעיף זה, תהיה זכאי לפנות לבית משפט השלום באופן הקבוע בתקנות שמכוח החוק, כדי שיורה להחברה לפעול כאמור.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הודעות Push\""}</Text>{


                                                                "\n" +
                                                                "החברה מיישמת ו/או עלולה ליישם בעתיד, במסגרת השימוש באפליקציה, שירות הודעות בדחיפה (להלן: "
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"הודעות ה-Push\""}</Text>{


                                                                ") המאפשר לשלוח התראות וצלילים אף אם האפליקציה איננה פעילה, זאת, דרך שרתי מערכת ההפעלה של המחשב בו מבוצע השימוש באפליקציה. \n" +
                                                                "יתכן, כי במסגרת השימוש באפליקציה, תישלחנה, מעת לעת, למחשבך הודעות Push באמצעותן תוכל להתעדכן אודות מוצרים ושירותים נוספים שהחברה סבורה כי אתה עשוי למצוא בהם עניין, וכן לקבל מידע נוסף אודות החברה ושירותיה. הודעות ה-Push תישלחנה בזמנים ובתדירות כפי שייקבע על-ידי החברה. \n" +
                                                                "הינך מצהיר כי ידוע לך שהודעות ה-Push עשויות לכלול מסרים שעשויים להיחשב כ-\"דבר פרסומת\" כהגדרתו בסעיף 30א לחוק התקשורת (בזק ושידורים), התשס\"ח–2008, והינך רשאי לבטל או לעדכן את האפשרות לקבל את הודעות ה-Push, כולן או מקצתן, בכל עת, באמצעות שינוי הגדרות האפליקציה במכשיר הנייד שברשותך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שירותי צדדים שלישיים"}</Text>{


                                                                " \n" +
                                                                "אנו רשאים להשתמש באפליקציה או בשירותי צד שלישי על מנת לאסוף, לאחסן ו/או לעבד את המידע שנאסף במסגרת הפורטל ו/או האפליקציה. אנו עושים מאמצים על מנת להתקשר עם צדדים שלישיים המפרסמים מדיניות פרטיות החלה על איסוף, אחסון, עיבוד ושימוש במידע אישי ובמידע לא אישי. שירותי צדדים שלישיים כוללים, בין היתר, Google Analytics, אשר מדיניות הפרטיות שלה מפורסמת בכתובות: https://www.google.com/policies/privacyוחברת קארדקום בע\"מ, אשר פרטים בנוגע למדיניות הפרטיות שלה ניתן למצוא בכתובות: http://www.cardcom.co.il/MainPage.aspx. \n" +
                                                                "יחד עם זאת, לחברה אין כל שליטה על צדדים שלישיים אלה. אנו ממליצים לך לקרוא את תנאי השימוש ומדיניות הפרטיות של צדדים שלישיים אלה ו/או לפנות אליהם במישרין על מנת שתוכל לדעת אילו סוגי מידע נאספים לגביך.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שינויים במדיניות הפרטיות"}</Text>{


                                                                "\n" +
                                                                "החברה שומרת על זכותה לשנות מדיניות פרטיות זו בכל זמן, ומבקשת מכלל המשתמשים לשוב ולבקר בדף זה לעיתים קרובות ככל האפשר. \n" +
                                                                "אנו נודיע למשתמש על כל שינוי מהותי בתנאי מדיניות פרטיות זו, על-ידי פופ-אפ בכניסה למוצר המבקש אישור מחדש למדיניות הפרטיות\n" +
                                                                " שינויים שאינם מהותיים יכנסו לתוקף תוך שבעה (7) ימים ממועד ההודעה כאמור. כל שאר השינויים במדיניות הפרטיות ייכנסו לתוקף באופן מידי והמשך השימוש שלך באפליקציה לאחר תאריך העדכון האחרון יהווה הסכמה שלך לכך שהשינויים יחייבו אותך. \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"שאלות"}</Text>{


                                                                "\n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאים, הינך מוזמן לפנות אלינו ב”צור קשר” דרך האתר https://www.bizibox.biz או באמצעות דואר אלקטרוני בכתובת: service@bizibox.biz. אנו נעשה את מירב המאמצים לחזור אליך תוך זמן סביר.\n"}
                                                            </Text>
                                                        )}
                                                        {showModalAgreement === 5 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text
                                                                    style={__inlineStyles.s1dn2cyx}>{"מדיניות קניין רוחני ושימוש אסורים כלליים באפליקציית bizibox לסריקת מסמכים\n" +
                                                                    "[עודכן בתאריך: 30/11/20]\n" +
                                                                    "\n"}</Text>

                                                                {
                                                                    "כאמור בהסכם רישיון שימוש באפליקציית bizibox לסריקת מסמכים, השימוש באפליקציה כפוף בין השאר למדיניות הקניין הרוחני ושימוש אסורים כלליים אשר מהווה חלק בלתי נפרד מ\"תנאי הרישיון\". ביטויים אשר לא הוגדרו במדיניות זו, תהא להם משמעות הזהה למשמעותם בהסכם. אנא קרא בעיון את ההוראות הבאות:\n"
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"קניין רוחני"}</Text>{


                                                                " \n" +
                                                                "מלוא זכויות הקניין הרוחני באפליקציה הנם בבעלות קניינית מלאה ובלעדית של החברה ו/או בשימושה לפי רישיון שימוש שקיבלה. \n" +
                                                                "בין זכויות קניין רוחני אלו, אך לא רק ומבלי להגביל את כלליות האמור: שמות מתחם (בין אם רשומים או ניתנים לרישום ובין אם לאו), חוויית משתמש, תוכן (מילולי, חזותי, קולי, או כל שילוב שלהם או חלק מהם וכן עיצובו, עיבודו, עריכתו ודרך הצגתו), טקסט, מידע, גרפיקה, עיצובים, תמונות, צילומים, וידאו/סרטונים, לוגו, סמלים, ממשקים, הודעות, מוניטין, זכויות יוצרים, סימני מסחר (בין רשומים ובין אם לאו), פטנטים, רעיונות, פיתוחים, קוד מקור, שיטות, תהליכים, טכנולוגיות, כל זכויות דומות באשר הן.\n" +
                                                                "המשתמש לא יעתיק, ישכפל, יפיץ, יפרסם, ישדר, יציג, ישנה, יעבד או יעשה כל שימוש באפליקציה לכל מטרה, שלא הותרה במפורש לפי תנאי השימוש, ובכלל זה כל שימוש העשוי לפגוע בזכויות הקניין הרוחני של החברה ו/או של צד ג' אחר כלשהו. \n" +
                                                                "המשתמש לא יעביר בכל דרך שהיא לצד ג' כלשהו כל ו/או חלק מהקניין הרוחני של החברה ו/או מהאפליקציה ו/או מרישיון השימוש שלו, ללא קבלת הסכמה מפורשת מראש ובכתב מאיתנו ובכפוף לה.  \n" +
                                                                "אישור תנאי השימוש על ידך מהווה הסכמה לכך שנבצע שימוש מכל סוג וכפי שנמצא לנכון, בכל משוב, המלצה או רעיון מכל סוג שהוא, שתעביר לחברה. בכך מוענק לנו רישיון תמידי, הניתן להעברה ולרישוי משנה, גלובלי, בלתי חוזר, משולם במלואו וללא חיוב בתגמולים להשתמש בכל דרך שהיא באלו. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"זכויות ושימושים בתמונות המסמכים הפיננסיים"}</Text>{


                                                                "\n" +
                                                                "השימוש באפליקציה מותנה בכך שצילום המסמכים שתעשה במסגרת שימושך באפליקציה יהיה של המסמכים הפיננסיים האישיים שלך בלבד. \n" +
                                                                "הזכויות במסמכים הפיננסיים אותם תצלם שייכות לך, ואתה מעניק לחברה רישיון חינם, כלל-עולמי, לא בלעדי, בלתי ניתן לביטול וניתן להעברה להשתמש, להעתיק, להפיץ, להכין יצירות נגזרות, ולבצע כל פעולה אחרת הנדרשת עפ\"י שיקול דעת החברה לצורך אספקת השירותים לפי תנאי הרישיון, והכול בהתאם למדיניות הפרטיות ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"רשות השימוש של החברה\""}</Text>{


                                                                ").\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימושים אסורים"}</Text>{


                                                                "\n" +
                                                                "פעולות מסוימות אסורות בעת השימוש באפליקציה, אי עמידה בהוראות המצוינות להלן אף עשויה לחשוף את המשתמש לחבות אזרחית ו/או פלילית. אינך רשאי (ואינך רשאי להתיר לכל צד שלישי) לבצע שימוש ו/או פעולה מבין השימושים שיפורטו להלן, אלא אם הותר לך במפורש על-פי תנאי שימוש אלה: \n" +
                                                                "להשתמש באפליקציה לכל מטרה בלתי חוקית, בלתי מוסרית, בלתי-מורשית ו/או אסורה. \n" +
                                                                "להשתמש באפליקציה למטרות מסחריות או שאינן פרטיות, ללא הסכמה מפורשת של החברה בכתב ומראש. \n" +
                                                                "להסיר או להפריד מהאפליקציה הגבלות וסימנים המציינים זכויות קנייניות של החברה והנך מצהיר ומתחייב בזאת כי תציית לכל החוקים החלים בעניין זה. \n" +
                                                                "להפר ו/או לפגוע בזכויות המשתמשים לפרטיות וזכויות אחרות, או לאסוף מידע אישי מזהה אודות משתמשים ללא הסכמתם המפורשת, בין אם באופן ידני או באמצעות שימוש בכל רובוט, עכביש, זחלן, כל יישום חיפוש או אחזור, או שימוש באמצעי, בתהליך או בשיטה ידניים או אוטומטיים אחרים על מנת להיכנס לאתר ולאחזר, לאסוף ו/או לשאוב מידע. \n" +
                                                                "לפגוע או לשבש בפעולת האפליקציה ו/או האפליקציה או השרתים או הרשתות המאחסנות את האתר, או להפר כל חוק, תקנה, דרישה, נוהל או מדיניות של שרתים או רשתות כאמור. \n" +
                                                                "להצהיר הצהרות שקריות או להציג מצג שווא בנוגע לקשר שלך עם כל אדם או גוף, או לציין במפורש או במרומז כי החברה משויכת אליך בכל דרך שהיא, מעניקה חסות, תומכת בך, באתר שלך, בעסקך או בהצהרותיך, או להציג מידע שקרי או לא מדויק אודות החברה. \n" +
                                                                "לבצע כל פעולה היוצרת או העלולה ליצור עומס גדול ובלתי סביר על תשתית האפליקציה.\n" +
                                                                "לעקוף את כל האמצעים בהם החברה משתמשת על מנת למנוע או להגביל את הגישה לאפליקציה.\n" +
                                                                "להעתיק, לתקן, לשנות, להתאים, למסור, להנגיש, לתרגם, להפנות, לבצע הנדסה חוזרת, להמיר קוד בינארי לקוד פתוח, לעשות דה-קומפילציה, או להפריד כל חלק באפליקציה.\n" +
                                                                "להציג לציבור, ליצור יצירות נגזרות, לבצע, להפיץ, לתת רישיון משנה, לעשות כל שימוש מסחרי, למכור, להשכיר, להעביר, להלוות, לעבד, לאסוף, לשלב עם אפליקציה אחרת – של כל חומר הכפוף לזכויות קנייניות של החברה, לרבות קניין רוחני של החברה בכל אופן או בכל אמצעי, אלא אם הדבר הותר במפורש בתנאים ו/או על-פי כל דין החל, המתיר פעולות אלו במפורש. \n" +
                                                                "לעשות כל שימוש באפליקציה לכל מטרה שלא הורשתה במפורש, ללא הסכמה של החברה בכתב ומראש. \n" +
                                                                "למכור, לתת רישיון, או לנצל למטרה מסחרית כלשהי כל שימוש או גישה לאפליקציה. \n" +
                                                                "ליצור מאגר מידע על-ידי הורדה ואחסון שיטתיים של כל או חלק מהתוכן באפליקציה.\n" +
                                                                "להעביר או להנגיש בכל דרך אחרת, בקשר לאפליקציה כל וירוס, “תולעת”, סוס טרויאני, באג, רוגלה, נוזקה, או כל קוד מחשב, קובץ או אשר עשויים להזיק, או נועדו להזיק לפעילות של כל חומרה, אפליקציה, ציוד תקשורת, קוד או רכיב. \n" +
                                                                "להפר אי אלו מתנאי הרישיון.\n"}</Text>
                                                        )}
                                                        {showModalAgreement === 4 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text style={__inlineStyles.s1dn2cyx}>
                                                                    {"מדיניות האחריות הכללית - bizibox לסריקת מסמכים\n" +
                                                                        "[עודכן בתאריך: 29/11/2020]\n" +
                                                                        "\n"
                                                                    }
                                                                </Text>


                                                                <Text
                                                                    style={__inlineStyles.smmolme}>{"כאמור בהסכם רישיון שימוש בתוכנת bizibox לסריקת מסמכים, השימוש באפליקציה כפוף בין השאר למדיניות האחריות הכללית של האפליקציה אשר מהווה חלק בלתי נפרד מ”תנאי הרישיון”. ביטויים אשר לא הוגדרו במדיניות זו, תהא להם משמעות הזהה למשמעותם בהסכם.אנא קרא בעיון את ההוראות הבאות:"}</Text>{


                                                                "\n" +
                                                                "אנו עושים מאמצים על מנת להבטיח שהאפליקציה תהייה זמינה עבורך באופן רציף וכי השימוש בה יהיה יעיל ומאובטח ככל הניתן. ככל שתתגלה תקלה הנובעת מהאפליקציה, נפעל לתקנה (יתכן כי באמצעות צד ג'), בכפוף לקבלת הודעת קריאה בסמוך למועד גילוי התקלה ולשיתוף פעולתך בנושא.\n" +
                                                                "עם זאת, השימוש באפליקציה, תלוי בגורמים שאינם בשליטת החברה ולכן איננו מתחייבים שהשימוש בה יהיה ללא תקלות ו/או הפרעות ו/או נקי מפגמים ו/או הגבלות אחרות ("
                                                            }<Text style={__inlineStyles.smmolme}>{"“תקלה”"}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"“תקלות”"}</Text>{


                                                                ") ולכן החברה אינה אחראית להיבטים אלו ולאחרים. אנא שים לב לתקלות אפשריות העלולות להתרחש במסגרת השימוש באפליקציה:\n"
                                                            }<Text style={__inlineStyles.smmolme}>{"זמינות"}</Text>{


                                                                " \n" +
                                                                "יתכן ומעת לעת לא יתאפשר זמנית השימוש באפליקציה בשל תקלה, עדכון, תחזוקה, תיקון ו/או כל פעולה אחרת, שהחברה, לפי שיקול דעתה הבלעדי תנקוט.  \n" +
                                                                "החברה שומרת לעצמה את הזכות לתקן, להרחיב, לשפר, לעדכן, לשדרג, לאבטח, להוסיף תכונות חדשות, להסיר, ו/או לערוך כל התאמה ו/או שינוי אחר באפליקציה, בלא צורך להודיע על כך מראש. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"דיוק וטכנולוגיה"}</Text>{


                                                                "\n" +
                                                                "החברה משקיעה מאמצים רבים בהגנה מפני סיכונים הטמונים בטכנולוגיה ומבצעת מאמצים רבים לנאמנות המידע ביחס לנתוני המקור, אך עם זאת, יתכנו אי-דיוקים במידע לאור גורמים רבים הקשורים בכשלים טכנולוגיים פוטנציאליים הכרוכים בסריקת מסמכים לרבות איכות הצילום, רזולוציית המצלמה וכד'.\n" +
                                                                "החברה אינה בודקת ואינה אחראית לדיוק ו/או לנכונות ו/או לשלמות התיעוד שתבצע והתוצרים שהיועץ הפיננסי שלך יפיק ממסמכים אלו. \n" +
                                                                "הנך מחויב לבדוק את דיוק תיעוד המסמכים הפיננסיים ביחס להשוואתם למסמכי המקור. \n" +
                                                                "החברה אינה מצהירה, בכל צורה כי המסמכים הפיננסיים המקוונים שיופקו באמצעות האפליקציה מדויקים, איכותיים, מקצועיים, נכונים.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"סיכוני אינטרנט"}</Text>{


                                                                " \n" +
                                                                "אנו משקיעים מאמצים רבים בהגנה מפני סיכונים הטמונים באינטרנט לרבות סיכוני סייבר. \n" +
                                                                "עם זאת, אין ביכולתנו ו/או בשליטתנו למנוע לחלוטין את חדירתן ופעולתן של תוכנות מזיקות וגורמים עוינים כגון וירוסים, באגים, רוגלות, או כל קודי מחשב, קבצים או תוכנות אחרות אשר עשויים לבצע תרמיות והונאות מקוונות וכד'.\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הגבלת אחריות"}</Text>{


                                                                "\n" +
                                                                "השירותים באפליקציה ניתנים לך “כמות שהם”(“as is”) , ללא כל התחייבות או אחריות מכל סוג שהוא, באופן מפורש או מכללא, לרבות בין השאר, אחריות בנוגע לסחירות, דיוק, אי הפרה של זכויות קניין רוחני, או להתאמה למטרה מסוימת.\n" +
                                                                "הסכמה לתנאי השימוש משמעה שבדקת את האפליקציה על כלל האמור בתנאי השימוש, ומצאת כי האפליקציה מתאימה לצרכיך ולמטרותיך.  \n" +
                                                                "כאמור ולמען הסר ספק, השימושים באפליקציה אינו מהווה ייעוץ כספי, פיננסי, חשבונאי, מיסויי, ייעוץ בהשקעות ו/או כל ייעוץ אחר, ואין בשימוש משום הצעה, שידול ו/או ייעוץ לביצוע כל עסקה, פעולה ו/או קבלת החלטה כלשהי.  \n" +
                                                                "החברה תהיה פטורה מכל אחריות לכל הוצאה, הפסד, נזק ישיר ו/או עקיף, הפסד הכנסה או עסקים, רווח מנוע, פגיעה במוניטין וכיו”ב, שנגרם ו/או אשר עלול להיגרם לך,  ו/או לכל צד ג' אחר בקשר עם ו/או כתוצאה משימוש באפליקציה בעקיפין /או במישרין ו/או בקשר עם תנאי השימוש ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"“פטור מאחריות”"}</Text>{


                                                                "). \n" +
                                                                "פטור מאחריות זה, כולל, בין השאר, אך לא רק, נזק עקב טעות, תקלות ,תפעול שגוי של האפליקציה, תקלות ו/או נזקים הנובעים מצדדים שלישיים להסכם, זמינות ו/או זמני תגובה של המערכות הממוחשבות שלך ו/או של צדדים שלישיים, שיבושים במידע ו/או בנתונים ו/או בקבלתם ו/או באובדנם כתוצאה מתקלות אחרות שאינן בשליטת החברה, ובכלל זה תקלה ו/או חוסר התאמה ו/או דיוק בין הנתונים המקוריים לאלו אשר נקלטו באפליקציה. \n" +
                                                                "החברה מצהירה, כי לא תוכל לספק את רישיון השימוש ללא הגבלת האחריות כאמור לעיל.  \n" +
                                                                "בכל מקרה, שלטענתך, נגרם לך ו/או למי מטעמך נזק בקשר לאפליקציה ו/או למידע ו/או לתנאי השימוש, עליך למסור מיד הודעה בכתב לחברה בליווי כל המידע ו/או החומר הרלבנטיים, ולשתף עמנו פעולה בכל עניין בקשר לכך.\n" +
                                                                "הנך מתחייב/ת בזאת לשפות ולפצות את החברה או מי מטעמה, בגין כל נזק, הוצאה או הפסד, ישיר או עקיף, לרבות הוצאות משפט ושכ”ט עורכי דין, שיגרמו לה בקשר עם הפרת תנאי השימוש, או ביצוע כל פעולה אחרת בניגוד לדין בקשר האפליקציה. \n" +
                                                                "\n" +
                                                                " \n" +
                                                                "\n"}</Text>
                                                        )}

                                                        {showModalAgreement === 6 && (
                                                            <Text
                                                                style={{
                                                                    color: "#022258",
                                                                    fontSize: sp(13.5),
                                                                    textAlign: "right",
                                                                    fontFamily: fonts.regular,
                                                                }}>
                                                                <Text style={__inlineStyles.s1dn2cyx}>
                                                                    {"הסכם רישיון שימוש בתוכנת bizibox לרו\"ח ויועצי מס\n" +
                                                                        "[עודכן בתאריך: 8 מרס, 2021]\n" +
                                                                        "\n"}
                                                                </Text>

                                                                <Text style={__inlineStyles.smmolme}>{"הקדמה"}</Text>{

                                                                "\n" +
                                                                "השימוש בתוכנת  bizibox ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"התוכנה\""}</Text>{


                                                                ") ע\"י רו\"ח ויועצי מס ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"המשתמש\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אתה\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"רו\"ח\""}</Text>{


                                                                ") מבית חברת איי-פקט בע\"מ ("
                                                            }<Text style={__inlineStyles.smmolme}>{"\"החברה\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"אנחנו\""}</Text>{


                                                                "), על השירותים הניתנים ו/או שיינתנו בה ו/או באמצעותה ("
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"\"השירותים\""}</Text>{


                                                                ") כפוף גם ל"}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 3,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות הפרטיות"}</Text>
                                                                {", "}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 4,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות האחריות הכללית"}</Text>
                                                                {" ו-"}
                                                                <Text
                                                                    onPress={() => {
                                                                        this.setState({
                                                                            backTo6: true,
                                                                            showModalAgreement: 5,
                                                                        });
                                                                    }}
                                                                    style={__inlineStyles.sd4wuv8}>{"מדיניות הקניין הרוחני והשימושים אסורים"}</Text>
                                                                {" של החברה (ביחד יקראו תנאי הסכם רישיון זה ומסמכי המדיניות "
                                                                }<Text
                                                                style={__inlineStyles.smmolme}>{"\"תנאי הרישיון\""}</Text>{


                                                                " או "
                                                            }<Text style={__inlineStyles.smmolme}>{"\"ההסכם\""}</Text>{


                                                                "). \n" +
                                                                "אישור תנאי הרישיון מהווים את הסכמתך לתוכנם ואת והתחייבותך לפעול בהתאם להם. הינך רשאי לסיים את ההסכם והרישיון בכל רגע נתון באמצעות שליחת הודעה לחברה, זאת ע\"י \"קריאת שרות\" הזמינה בתוכנה ו/או באמצעות משלוח מייל לכתובת service@bizibox.biz. לאחר קבלת הודעה כאמור, החברה תחסום את גישתך לתוכנה ותשמיד כל מידע שנאסף באמצעות התוכנה אודותיך ואודות לקוחותיך ונשמר במערכותיה בהתאם לתנאי ההסכם.  \n" +
                                                                "השימוש בשירותים שלנו כפוף לתנאי הרישיון העדכניים ביותר. עליך לדעת כי תנאי ההסכם ו/או תנאי השימוש עלולים להשתנות ולכן מומלץ לעיין בהם מפעם לפעם, אנו ניידע אותך ונבקש את הסכמתך לכך בעת שינויים מהותיים, ע\"י \"פופ-אפ\" אשר יופיע בעת הכניסה לתוכנה.\n" +
                                                                "האמור בתנאים אלה מתייחס באופן שווה לנשים וגברים, והשימוש בלשון זכר נעשה מטעמי נוחות. כותרות הסעיפים בהסכם זה נועדו לנוחות בלבד, ואין להתחשב בהן בפרשנות תנאי הרישיון. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"רישיון השימוש בתוכנה"}</Text>{


                                                                " \n" +
                                                                "במהלך תקופת ההסכם, בכפוף לכל דין, לנכונות הצהרותיך ומילוי כלל התחייבויותיך על פיו, ובכפוף לתשלום התמורה החודשית כפי שתסוכם בינך לבין החברה, החברה מעניקה לך בזאת רישיון שימוש מוגבל (כלומר, הרישיון ניתן לביטול, בלתי-ייחודי, בלתי ניתן להעברה, ולא ניתן להעניק בו רישיונות-משנה) בתוכנה, יצוין כי הרישיון מוענק למטרת ניהול נתוני רו\"ח ו/או הנתונים הפיננסיים של לקוחותיך אשר בהם אתה מבצע שימוש במסגרת מתן השירות להם ובהתאם להרשאתם המפורשת לעשות זאת (להלן בהתאמה: \"רישיון השימוש\" וה- \"נתונים\"). \n" +
                                                                "מובהר בזאת כי החברה תהיה זכאית להעניק לכל צד שלישי אחר רישיון זהה או דומה לרישיון השימוש לפי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"שימוש בתוכנה"}</Text>{


                                                                "\n" +
                                                                "באמצעות טכנולוגיית ליקוט, יבוא, עיבוד וקריאה אוטומטית, התוכנה קולטת את הנתונים הפיננסיים של לקוחותיך (לרבות נתוני כרטיסי אשראי וסליקה, הלוואות, פיקדונות, מסגרות אשראי) (בהתאמה : \"הטכנולוגיה\" ו\"הנתונים\"), ובאמצעות רכיב תוכנה המתממשק לתוכנות הנהלת החשבונות ניתן להציג את הנתונים הפיננסיים ביחס ללקוח או לקבוצת לקוחות ב-Dashboard, ולבצע מגוון פעולות ביחס אליהם, בין השאר: איתור מגמות ושינויים בהשוואה לתקופות קודמות, העברת כלל הנתונים אל תוכנות הנהלת החשבונות באופן אוטומטי ומהיר, הצגת דו\"חות חשבונאיים על פי נתוני תוכנות הנה\"ח, ויצירת פקודות יומן אוטומטיות זמניות (לתוכנת הנה\"ח, לחשבוניות ספקים/לקוחות, לתנועות בדפי הבנק). כן התוכנה מהווה ארכיון ממוחשב לכל המסמכים שהועלו אליה ומאפשרת שימושי BI שונים ( להלן, יחדיו: ה\"תוצרי השימוש\" או \"שימושי התוכנה המותרים\"). \n" +
                                                                "יובהר כי חלק מהשירותים יהיו זמינים בעתיד והחברה שומרת לעצמה את הזכות הבלעדית לשנות ו/או לעדכן ו/או להסיר חלק מהשירותים על פי שיקול דעתה הבלעדי. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הרשאת שימוש"}</Text>{


                                                                "\n" +
                                                                "הזנת הנתונים של לקוחותיך בתוכנה והשימוש בהם מותנה בקבלת הרשאה מפורשת לכך. עליך לקבל הרשאה זו מכל לקוח,לפיה הוא מודע ומסכים כי תזין את נתוניו בתוכנה ובהם יעשה שימוש כמפורט במדיניות הפרטיות. על ההרשאה להתקבל בטרם הזנת הנתונים ולהתייחס לאורך כל תקופת שימושך בתוכנה. \n" +
                                                                "בכלל זה עליך להביא לידיעת הלקוח במסגרת קבלת ההרשאה את ההיבטים הבאים: (1) תידרש גישה לנתוני הנהלת החשבונות וכניסה לחשבונות במוסדות הפיננסים. (2) כחלק משימושך בתוכנה תבצע באמצעותה קריאה אוטומטית של הנתונים מהם תפיק תוצרי השימוש. (3) במהלך ו/או במסגרת שימושך בתוכנה יישמר ו/או יבוצע שימוש במידע ע”י החברה בכדי לאפשר למשתמשים את השימוש בתוכנה ואת קבלת השירות מאיתנו, לאפשר לנו לשפר את השירות, להציע שירותים נוספים, לברר ולפעול בכל עניין הנוגע לתנאי שימוש אלו ולמדיניות הפרטיות, לנתח, לחקור ולבקר עניינים נוספים בקשר לתוכנה ו/או לשירותי החברה ו/או ביחס אליך וללקוחותיך. (4) אנו רשאים להסתייע בשירותי צד ג' בנוגע למידע (כגון גוגל ואמזון), והכול כמפורט בתנאי השימוש הכלליים ובמדיניות הפרטיות. (5) הוראות מדיניות הפרטיות חלות על הלקוח מרגע שנתוניו הוכנסו לתוכנה והלקוח מודע לתוכן מדיניות הפרטיות ומסכים לאמור בה. \n" +
                                                                "\n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"הצהרת המשתמש"}</Text>{


                                                                " \n" +
                                                                "באישורך והסכמתך לתנאי השימוש, יש בכדי להוות את הצהרתך להיבטים הבאים: \n" +
                                                                "\n" +
                                                                "אתה רשאי ומוסמך להתקשר בהסכם זה ולא קיימת כל מניעה חוקית, חוזית או אחרת להתקשרותך בו ו/או בביצוע התחייבויותיך על פיו ו/או ביחס לשימושך בתוכנה. \n" +
                                                                "לא תעשה כל שימוש בלתי מורשה עפ\"י הסכם זה. שימושך בתוכנה יעשה רק לצרכי שימושי התוכנה המותרים כהגדרתם, בהתאם לכל דין לרבות חוק הגנת הפרטיות והתקנות מכוחו וכאמור, לאחר קבלת ההרשאה.\n" +
                                                                "אתה תהייה אחראי כלפי החברה ו/או מי מטעמה לכל נזק, הפסד ו/או הוצאה שיגרמו לחברה ו/או מי מטעמה כתוצאה מדרישה ו/או תביעה של צד ג' כלשהו כתוצאה ממעשה ו/או מחדל שלך המהווה הפרה של הסכם זה, ותשפה את החברה ו/או מי מטעמה בגין כל נזק ו/או הוצאה שייגרמו לה. \n" +
                                                                "אתה מתחייב, לחדול מלהשתמש בתוכנה עבור כל לקוח, שחדל להיות לקוח שלך ו/או שביטל את הסכמתו לגבי המשך השימוש בתוכנה. עליך למסור לנו הודעה במקרה בו הלקוח הפסיק או הגביל את הרשאתו. \n"
                                                            }<Text style={__inlineStyles.smmolme}>{"כללי"}</Text>{


                                                                " \n" +
                                                                "התוכנה מסופקת לך לצורך שיפור תהליכי הנהלת החשבונות וייעול תהליכי העבודה בניהול המשרד ושיפור השירות ללקוחותיך בלבד, ובכל מקרה אינה מיועדת לספק לך או ללקוחותיך שירותי ייעוץ מכל סוג. על כן, השימוש בתוכנה אינו תחליף להפעלת שיקול דעתך העצמאי וכל פעולה ו/או החלטה על בסיס התוכנה היא באחריותך בלבד. \n" +
                                                                "מטעמי אבטחת מידע יידרש שימוש בשם משתמש וסיסמה אישיים של המשתמשים במשרדך, ואתה תנקוט בכל האמצעים הנחוצים לשמירת סודיותם ולאי חשיפתם לצד ג' כלשהו. \n" +
                                                                "תנאי שימוש אלה אינם יוצרים ולא יתפרשו כאילו הם יוצרים יחסי שותפות, מיזם משותף, יחסי עובד-מעסיק, יחסי שליחות או יחסי נותן-מקבל זיכיון בין הצדדים. \n" +
                                                                "סמכות השיפוט הבלעדית לדון בכל מחלוקת ו/או סכסוך בקשר עם תנאי הרישיון תהא נתונה לבית המשפט המוסמך במחוז תל אביב. \n"
                                                            }<Text
                                                                style={__inlineStyles.smmolme}>{"פניה לחברה"}</Text>{


                                                                " \n" +
                                                                "במידה ויש לך שאלות נוספות או הערות בנוגע לתנאים, הינך מוזמן לפנות אלינו ע\"י קריאת שרות דרך התוכנה,ב\"צור קשר\" באתר החברה https://www.bizibox.biz ובאמצעות דואר אלקטרוני בכתובת: service@bizibox.biz, אנו נעשה את מירב המאמצים לחזור אליך תוך זמן סביר. \n" +
                                                                "קראתי והבנתי את תנאי ההסכם ואני מסכימ/ה לכל התנאים המפורטים בהם.\n"}
                                                            </Text>
                                                        )}

                                                    </ScrollView>
                                                </View>
                                            </Fragment>
                                        )}


                                        {(showModalAgreement === 1 || showModalAgreement === 2 || showModalAgreement === 8) && (
                                            <View style={__inlineStyles.sh99u01}>
                                                <View style={__inlineStyles.s1nqzazw}>
                                                    <CheckBox
                                                        activeOpacity={1}
                                                        Component={TouchableWithoutFeedback}
                                                        onPress={() => this.setState({appAgreementConfirmation: !this.state.appAgreementConfirmation ? new Date(Date.now()).toISOString() : false})}
                                                        containerStyle={{
                                                            backgroundColor: "transparent",
                                                            left: 0,
                                                            top: 0,
                                                            margin: 0,
                                                            padding: 0,
                                                            borderWidth: 0,
                                                            right: 0,
                                                            width: "100%",
                                                            marginRight: -2,
                                                        }}
                                                        textStyle={{
                                                            fontSize: sp(15),
                                                            top: 0,
                                                            color: "#022258",
                                                            fontWeight: "normal",
                                                            textAlign: "right",
                                                            fontFamily: fonts.regular,
                                                            right: 0,
                                                            left: 0,
                                                            marginRight: 5,
                                                            margin: 0,
                                                            padding: 0,
                                                        }}
                                                        fontFamily={fonts.regular}
                                                        right
                                                        checkedColor="#022258"
                                                        uncheckedColor="#022258"
                                                        iconType="material-community"
                                                        checkedIcon="checkbox-marked"
                                                        uncheckedIcon="checkbox-blank-outline"
                                                        size={24}
                                                        iconRight
                                                        title={<View style={__inlineStyles.sq57r0m}>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>{"קראתי והבנתי את"}</Text>
                                                                <Text>{" "}</Text>
                                                                <Text
                                                                    onPress={() => {
                                                                        Linking.canOpenURL("https://bizibox.biz/terms-of-use-scanning-app/")
                                                                            .then(s => {
                                                                                if (s) {
                                                                                    Linking.openURL("https://bizibox.biz/terms-of-use-scanning-app/");
                                                                                }
                                                                            });
                                                                        // this.setState({
                                                                        //     showModalAgreement: 2,
                                                                        // })
                                                                        // this.updateAgreementCompaniesConfirmation(null, null, true)
                                                                    }}
                                                                    style={{
                                                                        fontSize: sp(15),
                                                                        color: "#038ed6",
                                                                        fontFamily: fonts.regular,
                                                                    }}>{"הסכם שימוש"}</Text>
                                                                <Text>{" "}</Text>
                                                                <Text
                                                                    onPress={() => {
                                                                        Linking.canOpenURL("https://bizibox.biz/privacy-policy-scanning-app/")
                                                                            .then(s => {
                                                                                if (s) {
                                                                                    Linking.openURL("https://bizibox.biz/privacy-policy-scanning-app/");
                                                                                }
                                                                            });
                                                                        // this.setState({
                                                                        //     showModalAgreement: 8,
                                                                        // })
                                                                        // this.updateAgreementCompaniesConfirmation(null, null, true)
                                                                    }}
                                                                    style={{
                                                                        fontSize: sp(15),
                                                                        color: "#038ed6",
                                                                        fontFamily: fonts.regular,
                                                                    }}>{"ומדיניות פרטיות"}</Text>
                                                            </View>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>ואני מסכימ/ה לכל התנאים המפורטים בהם</Text>
                                                            </View>
                                                        </View>}
                                                        checked={this.state.appAgreementConfirmation !== false}
                                                    />
                                                </View>
                                                <View style={__inlineStyles.s1nqzbsb}>
                                                    <CheckBox
                                                        activeOpacity={1}
                                                        Component={TouchableWithoutFeedback}
                                                        onPress={() => this.setState({sendMarketingInformation: !this.state.sendMarketingInformation ? new Date(Date.now()).toISOString() : false})}
                                                        containerStyle={{
                                                            backgroundColor: "transparent",
                                                            left: 0,
                                                            top: 0,
                                                            margin: 0,
                                                            padding: 0,
                                                            borderWidth: 0,
                                                            right: 0,
                                                            width: "100%",
                                                            marginRight: -2,
                                                        }}
                                                        textStyle={{
                                                            fontSize: sp(15),
                                                            top: 0,
                                                            color: "#022258",
                                                            fontWeight: "normal",
                                                            textAlign: "right",
                                                            fontFamily: fonts.regular,
                                                            right: 0,
                                                            left: 0,
                                                            marginRight: 5,
                                                            margin: 0,
                                                            padding: 0,
                                                        }}
                                                        fontFamily={fonts.regular}
                                                        right
                                                        checkedColor="#022258"
                                                        uncheckedColor="#022258"
                                                        iconType="material-community"
                                                        checkedIcon="checkbox-marked"
                                                        uncheckedIcon="checkbox-blank-outline"
                                                        size={24}
                                                        iconRight
                                                        title={<View style={__inlineStyles.s114xqgy}>
                                                            <View style={__inlineStyles.s107liiz}>
                                                                <Text style={{
                                                                    fontSize: sp(15),
                                                                    color: "#022258",
                                                                    fontFamily: fonts.regular,
                                                                }}>אשמח לקבל עדכונים על המוצרים</Text>
                                                            </View>
                                                        </View>}
                                                        checked={this.state.sendMarketingInformation !== false}
                                                    />
                                                </View>
                                                <View style={__inlineStyles.s1dc8mkm}>
                                                    <Button
                                                        onPress={() => {
                                                            AsyncStorage.setItem("hide_showModalAgreement", "true").then(() => {

                                                            });
                                                            this.setState({
                                                                showModalAgreement: false,
                                                            }, ()=>{
                                                                this.updateAgreementCompaniesConfirmation(this.state.appAgreementConfirmation, this.state.sendMarketingInformation, false);
                                                            });
                                                        }}
                                                        disabled={this.state.appAgreementConfirmation === false}
                                                        buttonStyle={{
                                                            width: 201,
                                                            height: 36,
                                                            backgroundColor: "#022258",
                                                            borderRadius: 5,
                                                        }}
                                                        title={<View style={__inlineStyles.s2eyadf}><Text style={{
                                                            color: "#ffffff",
                                                            fontSize: sp(18),
                                                            lineHeight: sp(18),
                                                            fontFamily: fonts.regular,
                                                            textAlign: "center",
                                                        }}>אישור</Text></View>}
                                                    />
                                                </View>
                                            </View>
                                        )}


                                    </Fragment>
                                </View>
                            </View>
                        </Animated.View>
                    </Modal>
                )}
            </SafeAreaView>
        );
    }
}

export default connect(state => ({
    token: state.token,
    user: state.user,
    isRtl: state.isRtl,
    companies: state.companies,
    currentCompanyId: state.currentCompanyId,
    taryePopupTimes: state.taryePopupTimes,
    mutavimPopupTimes: state.mutavimPopupTimes,
    globalParams: state.globalParams,
    companyUi: state.companyUi,
    alerts: state.alerts
}))(withTranslation()(Drawer));
