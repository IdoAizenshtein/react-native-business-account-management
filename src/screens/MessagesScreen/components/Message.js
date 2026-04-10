import {withTranslation} from 'react-i18next'
import React, {Fragment, PureComponent} from 'react'
import {Animated, Image, Text, TouchableOpacity, View} from 'react-native'
import {colors, fonts} from '../../../styles/vars'
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable'
import AppTimezone from '../../../utils/appTimezone'
import {Icon} from '@rneui/base'
import {getBankTransIcon, sp} from '../../../utils/func'
import CustomIcon from '../../../components/Icons/Fontello'
import {IS_IOS} from '../../../constants/common'
import {connect} from "react-redux";

class Message extends PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            animBg: new Animated.Value(IS_IOS ? 0 : 0),
        }

        if (props.isActive) {
            setTimeout(() => {
                Animated.timing(this.state.animBg, {
                    toValue: 1,
                    duration: 6000,
                    useNativeDriver: true,
                }).start()
            }, 10)
        }
    }

    get renderText() {
        const {
            data,
        } = this.props

        const messageTemplate = data.messageTemplate
        const linkedText = data.linked_text
        if (!linkedText ||
            (linkedText && data.linked_action && data.linked_action ===
                'getTransHistory' && this.props.companyUi.isLight)) {
            return (<Text style={{
                textAlign: 'right',
                color: '#022258',
                fontSize: sp(15),
                fontFamily: fonts.regular,
            }}>
                {messageTemplate}
            </Text>)
        } else {
            const linkedTextSplit = messageTemplate.split(linkedText)
            return (
                <Text style={{
                    textAlign: 'right',
                    color: '#022258',
                    fontSize: sp(15),
                    fontFamily: fonts.regular,
                }}>
                    <Text style={{}}>
                        {linkedTextSplit[0]}
                    </Text>
                    {data && data.linked_action && data.linked_action ===
                    'getTransHistoryForLite' ? (
                        <Text>
                            {linkedText}
                        </Text>
                    ) : (
                        <Text style={{color: '#037dba'}} onPress={this.onPressLinked}>
                            {linkedText}
                        </Text>
                    )}
                    {linkedTextSplit[1] && linkedTextSplit[1].length > 0 && (
                        <Text style={{}}>
                            {linkedTextSplit[1]}
                        </Text>
                    )}
                </Text>
            )
        }
    }


    componentDidUpdate(prevProps) {
        // Empty method - no logic needed
    }

    onPressLinked = () => {
        const {
            data,
            updateMessages,
            doAction,
        } = this.props
        updateMessages({
            messageIds: [data.messageId],
            indRead: true,
        })
        doAction(data)
    }

    onPressPeula = (type) => () => {
        const {
            data,
            updateMessages,
            doAction,
        } = this.props
        const peula = data[type]
        updateMessages({
            messageIds: [data.messageId],
            indRead: true,
        })
        doAction(data, peula)
    }

    update = (type) => {
        const {
            data,
            updateMessages,
        } = this.props
        const obj = {
            messageIds: [data.messageId],
        }
        if (type === 'read') {
            obj.indRead = !data.indRead
        } else if (type === 'hide') {
            obj.indHide = true
        }

        updateMessages(obj)
    }

    render() {
        const {
            t,
            data,
            isRtl,
            isActive,
        } = this.props
        const color = this.state.animBg.interpolate({
            inputRange: [0, 1],
            outputRange: ['#939292', '#ffffff'],
        })
        const left = [
            {
                backgroundColor: '#022258',
                component: (
                    <View style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        {!data.indRead && (<Image style={{
                            width: 20,
                            height: 20,
                        }}
                                                  source={require(
                                                      '../../../../assets/read.png')}/>)}
                        {data.indRead && (<Image style={{
                            width: 20,
                            height: 20,
                        }}
                                                 source={require(
                                                     '../../../../assets/unread.png')}/>)}
                        <Text style={{
                            paddingTop: 2,
                            color: '#fff',
                            fontSize: sp(14),
                            fontFamily: fonts.regular,
                        }}>{!data.indRead ? 'נקרא' : 'לא נקרא'}</Text>
                    </View>
                ),
                onPress: () => {
                    this.update('read')
                },
            },
            {
                backgroundColor: '#939292',
                component: (
                    <View style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <Icon type="material-community" size={24} color="#fff" name="close"/>
                        <Text style={{
                            color: '#fff',
                            fontSize: sp(14),
                            fontFamily: fonts.regular,
                            paddingTop: 2,
                        }}>הסתרה</Text>
                    </View>
                ),
                onPress: () => {
                    this.update('hide')
                },
            },
        ]
        return (
            <Fragment>
                <View style={{
                    borderRightColor: data.indAlert === 'bizibox' ? (data.indRead
                        ? '#ffffff'
                        : '#edf4f8') : (data.indAlert === 'red' ? '#cd1010' : '#f0c100'),
                    borderRightWidth: 5,
                }}>
                    <Swipeable
                        ref={(ref) => {
                            this._swipeableRef = ref
                        }}
                        renderLeftActions={isRtl ? (progress, dragX) => (
                            <View style={{width: 150, flexDirection: 'row'}}>
                                {left.map((action, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={{
                                            width: 75,
                                            backgroundColor: action.backgroundColor,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                        }}
                                        onPress={() => {
                                            action.onPress();
                                            this._swipeableRef && this._swipeableRef.close()
                                        }}
                                    >
                                        {action.component}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : undefined}
                        renderRightActions={!isRtl ? (progress, dragX) => (
                            <View style={{width: 150, flexDirection: 'row'}}>
                                {left.map((action, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={{
                                            width: 75,
                                            backgroundColor: action.backgroundColor,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                        }}
                                        onPress={() => {
                                            action.onPress();
                                            this._swipeableRef && this._swipeableRef.close()
                                        }}
                                    >
                                        {action.component}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : undefined}
                        friction={2}
                        overshootFriction={8}
                    >
                        <Animated.View style={{
                            backgroundColor: isActive ? color : '#ffffff',
                            flexDirection: 'row-reverse',
                            paddingVertical: 15,
                        }}>
                            <View style={{flex: 1}}/>
                            <View style={{
                                flex: 10,
                                flexDirection: 'column',
                                alignSelf: 'flex-start',
                                justifyContent: 'center',
                                alignItems: 'center',
                                alignContent: 'center',
                            }}>
                                {data.iconName === 'system_alert' && (
                                    <Image style={{
                                        width: 22,
                                        height: 22,
                                        marginHorizontal: 2,
                                    }}
                                           source={require('../../../../assets/b.png')}/>
                                )}
                                {data.iconName && data.iconName !== 'system_alert' && (
                                    <CustomIcon
                                        name={getBankTransIcon(data.iconName.replace(/_/g, ''))}
                                        size={22}
                                        color={colors.blue8}
                                    />
                                )}
                            </View>
                            <View style={{flex: 2}}/>
                            <View style={{
                                flex: 85,
                                alignContent: 'flex-start',
                                flexDirection: 'column',
                                justifyContent: 'flex-start',
                            }}>
                                <View style={{
                                    flexDirection: 'row-reverse',
                                }}>
                                    <Text style={{
                                        textAlign: 'right',
                                        color: '#022258',
                                        fontSize: sp(15),
                                        fontFamily: fonts.semiBold,
                                    }}>
                                        {AppTimezone.moment(data.dateCreated).format('DD/MM/YY')}
                                    </Text>
                                    <View style={{
                                        paddingHorizontal: 2,
                                    }}/>
                                    <Text numberOfLines={1}
                                          ellipsizeMode="tail"
                                          style={{
                                              textAlign: 'right',
                                              color: '#022258',
                                              fontSize: sp(15),
                                              fontFamily: fonts.light,
                                          }}>
                                        {(AppTimezone.moment()
                                                .diff(AppTimezone.moment(data.dateCreated), 'days') ===
                                            -1)
                                            ? (t('sumsTitles:today'))
                                            : (
                                                (AppTimezone.moment()
                                                        .diff(AppTimezone.moment(data.dateCreated), 'days') >
                                                    0)
                                                    ? t('bankAccount:lastUpdatedXDaysAgo', {
                                                        days: AppTimezone.moment()
                                                            .diff(AppTimezone.moment(data.dateCreated), 'days'),
                                                    })
                                                    : (t('bankAccount:lastUpdatedYesterday')))}
                                    </Text>
                                </View>
                                <View>
                                    {this.renderText}
                                </View>
                                {(data.peulaName1 || data.peulaName2) && (<View style={{
                                    alignItems: 'flex-start',
                                    flexDirection: 'row-reverse',
                                    marginTop: 5,
                                }}>
                                    {data.peulaName1 && (
                                        <TouchableOpacity
                                            onPress={this.onPressPeula('peula1')}>
                                            <Text
                                                style={{
                                                    color: '#037dba',
                                                    fontSize: sp(15),
                                                    fontFamily: fonts.regular,
                                                }}>
                                                {data.peulaName1}
                                            </Text></TouchableOpacity>
                                    )}
                                    {data.peulaName2 && (
                                        <View style={{
                                            paddingHorizontal: 10,
                                        }}/>)}
                                    {data.peulaName2 && (
                                        <TouchableOpacity
                                            onPress={this.onPressPeula('peula2')}>
                                            <Text style={{
                                                color: '#037dba',
                                                fontSize: sp(15),
                                                fontFamily: fonts.regular,
                                            }}>
                                                {data.peulaName2}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>)}
                            </View>
                            <View style={{flex: 2}}/>
                        </Animated.View>
                    </Swipeable>
                </View>
            </Fragment>
        )
    }
}

export default connect(state => ({
    companyUi: state.companyUi,
}))(withTranslation()(Message));
