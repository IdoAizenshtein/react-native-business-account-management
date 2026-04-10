/* eslint-disable react/no-unstable-nested-components */
import React, {PureComponent} from 'react';
import {View} from 'react-native';
import {connect} from 'react-redux';
import {NavigationContainer} from '@react-navigation/native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createStackNavigator} from '@react-navigation/stack';
import {setGlobalParams} from '../redux/actions/user';
import BootSplash from 'react-native-bootsplash';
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
    MAIN,
    MESSAGES,
    MUTAVIM,
    OVERVIEW,
    PACKAGES,
    RECOMMENDATION,
    SETTINGS,
    SIGNUP,
    SLIKA,
    UPLOADING_DOCUMENTS,
    WAITING_ABSORBED,
} from '../constants/navigation';
import {indexNav} from '../screens';
import Drawer from '../components/Drawer/Drawer';
import HeaderLeft from '../components/Header/HeaderLeft';
import HeaderRight from '../components/Header/HeaderRight';
import HeaderTitle from '../components/Header/HeaderTitle';
import Recommendation from '../components/Recommendation/Recommendation';
import {IS_IOS} from "../constants/common";

const {
    BankAccountsScreen,
    BankMatchScreen,
    CashFlowScreen,
    ChecksScreen,
    CreditCardsScreen,
    CyclicTransScreen,
    LandingScreen,
    LoginScreen,
    MessagesScreen,
    OverviewScreen,
    SettingsScreen,
    SignupScreen,
    SlikaScreen,
    HelpScreen,
    MutavimScreen,
    PackagesScreen,
    BudgetScreen,
    UploadingDocumentsScreen,
    ArchivesScreen,
    WaitingAndGotAbsorbedScreen,
} = indexNav;

const Drawers = createDrawerNavigator();
const Stack = createStackNavigator();

class CustomDrawerContent extends PureComponent {
    render() {
        const {props, main_props} = this.props;
        return <Drawer {...props} {...main_props} />;
    }
}

class CustomHeaderLeft extends PureComponent {
    render() {
        const {prop, props} = this.props;
        return <HeaderLeft {...prop} {...props} />;
    }
}

class CustomHeaderRight extends PureComponent {
    render() {
        const {prop, props, isModal} = this.props;
        return <HeaderRight isModal={isModal} {...prop} {...props} />;
    }
}

class CustomHeaderTitle extends PureComponent {
    render() {
        const {prop, props, showTitle} = this.props;
        return <HeaderTitle showTitle={showTitle} {...prop} {...props} />;
    }
}

class MainStack extends PureComponent {
    renderHeaderLeft(prop, props) {
        return <CustomHeaderLeft prop={prop} props={props}/>;
    }

    renderHeaderRight(prop, props, isModal) {
        return <CustomHeaderRight prop={prop} props={props} isModal={isModal}/>;
    }

    renderHeaderTitle(prop, props, showTitle) {
        return <CustomHeaderTitle prop={prop} props={props} showTitle={showTitle}/>;
    }

    render() {
        const main_props = this.props.main_props;

        return (
            <Stack.Navigator
                id="StackNavigator"
                initialRouteName={LOGIN}
                screenOptions={prop => {
                    const {openedBottomSheet} = main_props;
                    return {
                        // contentStyle: { backgroundColor: '#ffffff' },
                        presentation: 'card',
                        animation: 'none',
                        headerStyle: {
                            height: 56,
                            backgroundColor: openedBottomSheet
                                ? '#000000cc'
                                : '#ffffff',
                            opacity: openedBottomSheet ? 0.8 : 1,
                        },
                        // headerTitleContainerStyle: {height: 40},
                        // headerLeftContainerStyle: {height: 40},
                        // headerRightContainerStyle: {height: 40},
                        headerTintColor: '#fff',
                        headerTitleAlign: 'center',
                        headerTitleStyle: {
                            flex: 1,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                        },
                        headerBackground: () => (
                            <View
                                style={{
                                    flex: 1,
                                    backgroundColor: openedBottomSheet ? '#000000cc' : '#ffffff',
                                }}
                            />
                        ),
                        headerStatusBarHeight: 0,
                        headerLeft: props => this.renderHeaderLeft(prop, props),
                        headerRight: props => this.renderHeaderRight(prop, props),
                        headerTitle: props => this.renderHeaderTitle(prop, props),
                        gestureEnabled: false, //prop.route.name !== 'LOGIN',
                    };
                }}>
                <Stack.Screen
                    name={LOGIN}
                    options={{
                        headerShown: false,
                        gestureEnabled: false,
                        freezeOnBlur: true
                    }}
                    component={LoginScreen}
                />
                <Stack.Screen name={OVERVIEW} component={OverviewScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={LANDING} component={LandingScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={BANK_ACCOUNTS} component={BankAccountsScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={CREDIT_CARD} component={CreditCardsScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={SLIKA} component={SlikaScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={CASH_FLOW} component={CashFlowScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={MUTAVIM} component={MutavimScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={CHECKS} component={ChecksScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={CYCLIC_TRANS} component={CyclicTransScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={BANK_MATCH} component={BankMatchScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={SETTINGS} component={SettingsScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={MESSAGES} component={MessagesScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen
                    name={RECOMMENDATION}
                    component={Recommendation}
                    options={prop => ({
                        freezeOnBlur: true,
                        animation: 'slide_from_right',
                        headerStyle: {
                            backgroundColor: '#022258',
                            height: 58,
                        },
                        headerTintColor: '#fff',
                        headerTitleStyle: {
                            fontWeight: 'bold',
                        },
                        headerBackground: () => (
                            <View
                                style={{
                                    flex: 1,
                                    backgroundColor: '#022258',
                                }}
                            />
                        ),
                        headerShown: true,
                        headerLeft: () => null,
                        headerRight: this.renderHeaderRight.bind(this, prop, true),
                        headerTitle: this.renderHeaderTitle.bind(this, prop, true),
                    })}
                />
                <Stack.Screen name={HELP} component={HelpScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen
                    name={UPLOADING_DOCUMENTS}
                    options={{gestureEnabled: false, freezeOnBlur: true}}
                    component={UploadingDocumentsScreen}
                />
                <Stack.Screen name={ARCHIVES} component={ArchivesScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen
                    name={GOT_ABSORBED}
                    component={WaitingAndGotAbsorbedScreen}
                    options={{freezeOnBlur: true}}
                />
                <Stack.Screen
                    name={WAITING_ABSORBED}
                    component={WaitingAndGotAbsorbedScreen}
                    options={{freezeOnBlur: true}}
                />
                <Stack.Screen name={PACKAGES} component={PackagesScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen name={BUDGET} component={BudgetScreen} options={{freezeOnBlur: true}}/>
                <Stack.Screen
                    name={SIGNUP}
                    component={SignupScreen}
                    options={{
                        headerShown: false,
                        gestureEnabled: false,
                        freezeOnBlur: true
                    }}
                />
            </Stack.Navigator>
        );
    }
}

class AppDrawer extends PureComponent {
    constructor(props) {
        super(props);
        this._lastRouteName = null;
    }

    componentDidMount() {
        BootSplash.hide({fade: true});
    }

    renderDrawerContent = (props) => {
        return <CustomDrawerContent props={props} main_props={this.props}/>;
    };
    MainStackScreen = (props) => {
        return <MainStack {...props} main_props={this.props}/>;
    };

    render() {
        const main_props = this.props;
        return (
            <NavigationContainer
                onStateChange={state => {
                    if (!state) return;
                    const current = getActiveRouteName(state);
                    if (this._lastRouteName === current) return;
                    this._lastRouteName = current;
                    main_props.dispatch(
                        setGlobalParams({
                            ...main_props.globalParams,
                            currentState: current,
                        }),
                    );
                }}>
                <Drawers.Navigator
                    id="DrawerNavigator"
                    screenOptions={{
                        drawerStyle: {
                            width: 300, //Dimensions.get('window').width - 150,
                            borderTopLeftRadius: 0,
                            borderBottomLeftRadius: 0,
                            borderTopRightRadius: 0,
                            borderBottomRightRadius: 0,
                        },
                        drawerPosition: main_props.isRtl ? 'right' : 'left',
                        headerShown: false,
                        swipeEnabled: false,
                        gestureEnabled: true,
                        drawerType: IS_IOS ? 'slide' : 'front',
                        animationEnabled: true,
                        swipeEdgeWidth: 50,
                        lazy: true,
                        detachInactiveScreens: true,
                    }}
                    drawerContent={this.renderDrawerContent}>
                    <Drawers.Screen
                        name={MAIN}
                        component={this.MainStackScreen}
                    />
                </Drawers.Navigator>
            </NavigationContainer>
        );
    }
}

const getActiveRouteName = state => {
    const route = state.routes[state?.index || 0];

    if (route.state) {
        return getActiveRouteName(route.state);
    }

    return route.name;
};

export default connect(state => ({
    isRtl: state.isRtl,
    openedBottomSheet: state.openedBottomSheet,
    globalParams: state.globalParams,
}))(AppDrawer);