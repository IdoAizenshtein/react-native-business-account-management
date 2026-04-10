import React, { Fragment, PureComponent } from 'react';
import {
    Animated,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Divider, Icon } from '@rneui/base';
import CustomIcon from '../../components/Icons/Fontello';
import { combineStyles as cs, sp } from '../../utils/func';
import { colors, fonts } from '../../styles/vars';
import styles from './DropdownPanelStyles';
import commonStyles from '../../styles/styles';
import { DrawerActions } from '@react-navigation/native';
import { connect } from 'react-redux';
import { setCompanyUi } from '../../redux/actions/companyUi';

const AnimatedIcon = Animated.createAnimatedComponent(Icon);

// זה הגובה של שורת הכותרת (בערך מה שהיה קודם, 63)
const HEADER_HEIGHT = 63;

class DropdownPanel extends PureComponent {
    constructor(props) {
        super(props);
        this.state = {
            height: new Animated.Value(HEADER_HEIGHT),
            maxHeight: 0,
        };
    }

    menuClose = () => {
        const { height } = this.state;

        Animated.timing(height, {
            toValue: HEADER_HEIGHT,
            duration: 200,
            useNativeDriver: false,
        }).start();
    };

    menuOpen = () => {
        const { height, maxHeight } = this.state;

        Animated.timing(height, {
            toValue: HEADER_HEIGHT + maxHeight,
            duration: 200,
            useNativeDriver: false,
        }).start();
    };

    handleTitlePress = () => {
        const { items, name, onMenuToggle, index, notActive } = this.props;

        if (items) {
            return onMenuToggle();
        }

        const { companyUi } = this.props;

        if (
            notActive &&
            (companyUi.trialBlocked ||
                (companyUi.budgetPopUpType &&
                    (companyUi.budgetPopUpType === 2 || companyUi.budgetPopUpType === 3)))
        ) {
            if (name === 'BUDGET') {
                if (companyUi.budgetExpiredDays === 0) {
                    this.props.dispatch(
                        setCompanyUi({
                            ...this.props.companyUi,
                            badgetPopup: true,
                        }),
                    );
                    this.handleCloseDrawer();
                } else if (companyUi.budgetExpiredDays > 0) {
                    this.props.onLinkPress(name, index);
                }
            } else if (companyUi.trialBlocked) {
                this.props.dispatch(
                    setCompanyUi({
                        ...this.props.companyUi,
                        trialBlockedPopup: true,
                    }),
                );
                this.handleCloseDrawer();
            } else {
                if (name === 'PACKAGES') {
                    this.props.onLinkPress(name, index);
                } else {
                    this.handleCloseDrawer();
                }
            }
        } else {
            this.props.dispatch(
                setCompanyUi({
                    ...this.props.companyUi,
                    trialBlockedPopup: false,
                }),
            );
            this.props.onLinkPress(name, index);
        }
    };

    handleDiamondPress = () => {
        const { companyUi } = this.props;
        if (
            companyUi.budgetPopUpType &&
            (companyUi.budgetPopUpType === 2 || companyUi.budgetPopUpType === 3)
        ) {
            this.props.dispatch(
                setCompanyUi({
                    ...this.props.companyUi,
                    badgetPopup: true,
                }),
            );
            this.handleCloseDrawer();
        }
    };

    setMaxHeight = e => {
        const maxHeight = e.nativeEvent.layout.height;

        this.setState({ maxHeight }, () => {
            if (this.props.isOpen) {
                this.menuOpen();
            }
        });
    };

    handleLinkPress = screenName => () => this.props.onLinkPress(screenName);

    handleCloseDrawer = () =>
        this.props.navigation.dispatch(DrawerActions.closeDrawer());

    componentDidUpdate(prevProps) {
        if (!this.props.items) {
            return;
        }

        if (prevProps.isOpen && !this.props.isOpen) {
            return this.menuClose();
        }

        if (!prevProps.isOpen && this.props.isOpen) {
            return this.menuOpen();
        }
    }

    getActiveRouteName = state => {
        const route = state.routes[state?.index || 0];

        if (route.state) {
            // Dive into nested navigators
            return this.getActiveRouteName(route.state);
        }

        return route.name;
    };

    render() {
        const { height } = this.state;
        const {
            title,
            items,
            isRtl,
            icon,
            isFirst,
            isLast,
            isOpen,
            notActive,
            name,
            state,
        } = this.props;

        const navigationState = state;

        const divider = (
            <Divider
                style={[
                    cs(isRtl, styles.divider, styles.dividerRtl),
                    {
                        backgroundColor: '#b9b9b9',
                    },
                ]}
            />
        );

        const routeName = this.getActiveRouteName(navigationState);

        return (
            <Fragment>
                {!isFirst && !isOpen && divider}

                <Animated.View
                    style={cs(isRtl, [styles.container, { height }], styles.containerRtl)}
                >
                    <View
                        style={cs(
                            isRtl,
                            cs(isOpen, styles.titleContainer, styles.active),
                            styles.titleContainerRtl,
                        )}
                    >
                        <View
                            style={cs(isRtl, styles.titleWrapper, styles.titleWrapperRtl)}
                        >
                            <TouchableOpacity
                                style={cs(isRtl, styles.titleItem, styles.titleItemRtl)}
                                onPress={this.handleTitlePress}
                                activeOpacity={0.7}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                {icon &&
                                    icon !== 'RECOMMENDATION' &&
                                    icon !== 'HELP' &&
                                    icon !== 'mutavimMenu' && (
                                        <CustomIcon
                                            name={icon}
                                            size={25}
                                            color={
                                                isOpen
                                                    ? colors.white
                                                    : !notActive
                                                        ? colors.blue3
                                                        : '#f3c935'
                                            }
                                        />
                                    )}

                                {icon && icon === 'RECOMMENDATION' && !notActive && (
                                    <Image
                                        style={[styles.imgIcon, { width: 25, height: 25 }]}
                                        source={require('../../../assets/RECOMMENDATION.png')}
                                    />
                                )}

                                {icon && icon === 'RECOMMENDATION' && notActive && (
                                    <Image
                                        style={[styles.imgIcon, { width: 25.5, height: 25.5 }]}
                                        source={require('../../../assets/RECOMMENDATIONLight.png')}
                                    />
                                )}

                                {icon && icon === 'mutavimMenu' && (
                                    <Image
                                        style={[styles.imgIcon, { width: 26.5, height: 16.5 }]}
                                        source={require('../../../assets/mutavimMenu.png')}
                                    />
                                )}

                                {icon && icon === 'HELP' && (
                                    <View
                                        style={{
                                            width: 25,
                                            height: 25,
                                            borderWidth: 1,
                                            borderColor: colors.blue3,
                                            borderRadius: 20,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                fontFamily: fonts.regular,
                                                color: colors.blue3,
                                                fontSize: sp(16),
                                                lineHeight: 25,
                                                textAlign: 'center',
                                            }}
                                        >
                                            {'?'}
                                        </Text>
                                    </View>
                                )}

                                <Text
                                    style={[
                                        cs(isOpen, styles.title, styles.titleActive),
                                        {
                                            color: isOpen
                                                ? colors.white
                                                : !notActive
                                                    ? colors.blue4
                                                    : '#f3c935',
                                        },
                                    ]}
                                >
                                    {title}
                                </Text>

                                {notActive && name && name === 'BUDGET' && (
                                    <TouchableOpacity
                                        style={__inlineStyles.s1kqkhzq}
                                        onPress={this.handleDiamondPress}
                                    >
                                        {isOpen && (
                                            <Image
                                                style={[
                                                    styles.imgIcon,
                                                    { width: 29, height: 29, marginLeft: 'auto' },
                                                ]}
                                                source={require('../../../assets/diamondLightNavWhite.png')}
                                            />
                                        )}
                                        {!isOpen && (
                                            <Image
                                                style={[
                                                    styles.imgIcon,
                                                    { width: 29, height: 29, marginLeft: 'auto' },
                                                ]}
                                                source={require('../../../assets/diamondLightNav.png')}
                                            />
                                        )}
                                    </TouchableOpacity>
                                )}

                                {notActive && name && name !== 'BUDGET' && isOpen && (
                                    <Image
                                        style={[
                                            styles.imgIcon,
                                            { width: 29, height: 29, marginLeft: 'auto' },
                                        ]}
                                        source={require('../../../assets/diamondLightNavWhite.png')}
                                    />
                                )}

                                {notActive && name && name !== 'BUDGET' && !isOpen && (
                                    <Image
                                        style={[
                                            styles.imgIcon,
                                            { width: 29, height: 29, marginLeft: 'auto' },
                                        ]}
                                        source={require('../../../assets/diamondLightNav.png')}
                                    />
                                )}
                            </TouchableOpacity>

                            {items && (
                                <AnimatedIcon
                                    type="material-community"
                                    size={18}
                                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                                    color={isOpen ? colors.white : colors.blue4}
                                />
                            )}
                        </View>
                    </View>

                    {items && (
                        <View
                            style={cs(isRtl, styles.body, styles.bodyRtl)}
                            onLayout={this.setMaxHeight}
                        >
                            {items.map(item => (
                                <TouchableOpacity
                                    key={`${item.title}_${item.name}`}
                                    style={cs(
                                        isRtl,
                                        styles.childWrapper,
                                        styles.childWrapperRtl,
                                    )}
                                    onPress={
                                        routeName === item.name
                                            ? this.handleCloseDrawer
                                            : this.handleLinkPress(item.name)
                                    }
                                >
                                    <Text
                                        style={[
                                            cs(isRtl, styles.childTitle, commonStyles.textRight),
                                            {
                                                fontFamily:
                                                    routeName === item.name ? fonts.bold : fonts.regular,
                                            },
                                        ]}
                                    >
                                        {item.title}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </Animated.View>

                {isLast && divider}
            </Fragment>
        );
    }
}

const __inlineStyles = StyleSheet.create({
    s1kqkhzq: { marginLeft: 'auto' },
});

export default connect(state => ({
    companyUi: state.companyUi,
}))(DropdownPanel);