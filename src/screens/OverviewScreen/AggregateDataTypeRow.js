import {Animated, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {Fragment} from 'react'
import {withTranslation} from 'react-i18next'
import {combineStyles as cs, getFormattedValueArray, sp,} from '../../utils/func'
import AnimatedControlledRow from '../../components/DataRow/AnimatedControlledRow'
import commonStyles from '../../styles/styles'
import styles, {DATA_ROW_HEIGHT} from './OverviewScreenStyles'
import {colors, fonts} from '../../styles/vars'
import AppTimezone from '../../utils/appTimezone'
import {connect} from 'react-redux'
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable'
import CustomIcon from '../../components/Icons/Fontello'

class AggregateDataTypeRow extends AnimatedControlledRow {
    constructor(props) {
        super(props)

        this.initialHeight = DATA_ROW_HEIGHT
        this.maxHeight = this.initialHeight
        this.state = this.initialState
    }

    get initialState() {
        return {
            ...super.initialState,
            categoriesModalIsOpen: false,
            currentEditBankTrans: null,
            chequeComment: null,
        }
    }

    render() {
        const {
            isOpen,
            isRtl,
            item,
            onItemToggle,
            expenses,
            translates,
            markRow,
            openPopUp,
        } = this.props
        const {height} = this.state
        const wrapperStyles = cs(isOpen, styles.dataRow, styles.dataRowActive)
        const withinRowStyles = cs(isRtl, commonStyles.row, commonStyles.rowReverse)

        const total = getFormattedValueArray(item.dateTotals[0].total)
        const numberStyle = cs(expenses,
            [styles.dataValue, {color: colors.green4}], {color: colors.red2})
        const isGraph = item.dateTotals.length > 1
        const totalGraph = (isGraph) ? (item.dateTotals[1].total +
            item.dateTotals[2].total + item.dateTotals[3].total) : null
        const right = [ // eslint-disable-line no-unused-vars
            {
                backgroundColor: '#e2e1e1',
                component: (
                    <View style={__inlineStyles.ss4peku}>
                        <CustomIcon name={!item.pressed ? 'greenpie' : 'redpie'}
                                    size={25}
                                    color={!item.pressed ? '#229f88' : '#022258'}
                        />
                    </View>
                ),
                onPress: markRow,
            },
        ]
        return (
            <Fragment>
                <Swipeable
                    ref={ref => (this.swipeRef = ref)}
                    friction={2}
                    overshootFriction={8}
                    overshootLeft={false}
                    overshootRight={false}
                    leftThreshold={30}
                    rightThreshold={30}
                    // no forced close on open – rely on which side renders actions
                    renderLeftActions={isRtl ? undefined : () => (
                        <View style={__inlineStyles.s1e1ytaf}>
                            <TouchableOpacity
                                style={__inlineStyles.sbaxoka}
                                onPress={() => {
                                    markRow();
                                    if (this.swipeRef && this.swipeRef.close) this.swipeRef.close();
                                }}
                            >
                                <CustomIcon
                                    name={!item.pressed ? 'greenpie' : 'redpie'}
                                    size={25}
                                    color={!item.pressed ? '#229f88' : '#022258'}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                    renderRightActions={isRtl ? () => (
                        <View style={__inlineStyles.s1e1ytaf}>
                            <TouchableOpacity
                                style={__inlineStyles.sbaxoka}
                                onPress={() => {
                                    markRow();
                                    if (this.swipeRef && this.swipeRef.close) this.swipeRef.close();
                                }}
                            >
                                <CustomIcon
                                    name={!item.pressed ? 'greenpie' : 'redpie'}
                                    size={25}
                                    color={!item.pressed ? '#229f88' : '#022258'}
                                />
                            </TouchableOpacity>
                        </View>
                    ) : undefined}
                >
                    <View style={__inlineStyles.s1jgc2du}/>
                    <Animated.View
                        style={[
                            styles.dataRowAnimatedWrapper,
                            {
                                height,
                                backgroundColor: item.pressed ? '#ffffff' : '#f3f2f2',
                            }]}
                    >
                        <TouchableOpacity
                            activeOpacity={(item.pressed) ? 0.2 : 1}
                            onPress={item.pressed ? openPopUp : null}
                        >
                            <View style={wrapperStyles} onLayout={this.setMinHeight}>
                                <View style={[
                                    withinRowStyles, {
                                        justifyContent: 'flex-start',
                                    }]}
                                >
                                    <View style={__inlineStyles.s1an0yfu}>
                                        <Text numberOfLines={1} ellipsizeMode="tail" style={[
                                            {
                                                color: item.pressed ? colors.blue8 : '#687f96',
                                                fontSize: sp(18),
                                            }, cs(isOpen, {
                                                fontFamily: fonts.semiBold,
                                            }, {
                                                fontFamily: fonts.bold,
                                            })]}
                                        >
                                            {translates ? (this.props.searchkey &&
                                            this.props.searchkey.length > 0 &&
                                            this.props.searchkey.length > 0 &&
                                            this.props.searchkey.find(
                                                (it) => it.paymentDescription === item.description)
                                                ? this.props.searchkey.find(
                                                    (it) => it.paymentDescription ===
                                                        item.description).name
                                                : '') : item.description}
                                        </Text>
                                    </View>
                                    {item.pressed && (
                                        <Fragment>
                                            <View style={__inlineStyles.s1a1x83k}>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    <Text style={[
                                                        numberStyle, {fontSize: sp(18)}, cs(isOpen, {
                                                            fontFamily: fonts.semiBold,
                                                        }, {
                                                            fontFamily: fonts.bold,
                                                        })]}
                                                    >{total[0]}</Text>
                                                    <Text style={[
                                                        styles.fractionalPart,
                                                        {fontSize: sp(18)}]}
                                                    >.{total[1]}</Text>
                                                </Text>
                                            </View>
                                            <View style={__inlineStyles.sylftq3}>
                                                <Text numberOfLines={1} ellipsizeMode="tail" style={[
                                                    {
                                                        textAlign: 'right',
                                                        color: colors.blue8,
                                                        fontSize: sp(18),
                                                    }, cs(isOpen, {
                                                        fontFamily: fonts.semiBold,
                                                    }, {
                                                        fontFamily: fonts.bold,
                                                    })]}
                                                >
                                                    {item.prc}{'%'}
                                                </Text>
                                            </View>
                                            {isGraph && (
                                                <TouchableOpacity
                                                    onPress={onItemToggle}
                                                    style={__inlineStyles.s1urqcgg}
                                                >
                                                    <View style={__inlineStyles.s1bwznco}>
                                                        <View
                                                            style={{
                                                                marginHorizontal: 1.5,
                                                                backgroundColor: (isOpen) ? expenses
                                                                    ? '#e0474d'
                                                                    : '#3a9c68' : '#d0dde4',
                                                                height: totalGraph ? ((100 *
                                                                        item.dateTotals[1].total / (totalGraph)) *
                                                                    0.3) : 0,
                                                                width: 5,
                                                                position: 'relative',
                                                            }}
                                                        />
                                                        <View
                                                            style={{
                                                                marginHorizontal: 1.5,
                                                                backgroundColor: (isOpen) ? expenses
                                                                    ? '#e0474d'
                                                                    : '#3a9c68' : '#d0dde4',
                                                                height: totalGraph ? ((100 *
                                                                        item.dateTotals[2].total / (totalGraph)) *
                                                                    0.3) : 0,
                                                                width: 5,
                                                                position: 'relative',
                                                            }}
                                                        />
                                                        <View
                                                            style={{
                                                                marginHorizontal: 1.5,
                                                                backgroundColor: (isOpen) ? expenses
                                                                    ? '#e0474d'
                                                                    : '#3a9c68' : '#d0dde4',
                                                                height: totalGraph ? ((100 *
                                                                        item.dateTotals[3].total / (totalGraph)) *
                                                                    0.3) : 0,
                                                                width: 5,
                                                                position: 'relative',
                                                            }}
                                                        />
                                                    </View>
                                                </TouchableOpacity>
                                            )}
                                        </Fragment>
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>

                        <View onLayout={this.setMaxHeight}>
                            {isGraph && (
                                <View style={__inlineStyles.s19iwdbi}>
                                    <View style={__inlineStyles.s1pu7eqq}>
                                        <View style={__inlineStyles.s1shdbf4}>
                                            <View
                                                style={__inlineStyles.shpm2r4}
                                            >
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{getFormattedValueArray(
                                                        item.dateTotals[1].total)[0]}</Text>
                                                </View>
                                                <View
                                                    style={{
                                                        borderTopRightRadius: 3,
                                                        borderTopLeftRadius: 3,
                                                        backgroundColor: expenses ? '#e0474d' : '#3a9c68',
                                                        height: totalGraph
                                                            ? ((100 * item.dateTotals[1].total /
                                                                (totalGraph)) * 1.1)
                                                            : 0,
                                                        width: 23,
                                                        alignSelf: 'center',
                                                        position: 'relative',
                                                    }}
                                                />
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{AppTimezone.moment(item.dateTotals[1].date)
                                                        .format('MM/YYYY')}</Text>
                                                </View>
                                            </View>
                                            <View style={__inlineStyles.shpm2r4}
                                            >
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{getFormattedValueArray(
                                                        item.dateTotals[2].total)[0]}</Text>
                                                </View>
                                                <View
                                                    style={{
                                                        borderTopRightRadius: 3,
                                                        borderTopLeftRadius: 3,
                                                        backgroundColor: expenses ? '#e0474d' : '#3a9c68',
                                                        zIndex: 1,
                                                        height: totalGraph
                                                            ? ((100 * item.dateTotals[2].total /
                                                                (totalGraph)) * 1.1)
                                                            : 0,
                                                        width: 23,
                                                        alignSelf: 'center',
                                                        position: 'relative',
                                                    }}
                                                />
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{AppTimezone.moment(item.dateTotals[2].date)
                                                        .format('MM/YYYY')}</Text>
                                                </View>
                                            </View>
                                            <View style={__inlineStyles.shpm2r4}
                                            >
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{getFormattedValueArray(
                                                        item.dateTotals[3].total)[0]}</Text>
                                                </View>
                                                <View
                                                    style={{
                                                        borderTopRightRadius: 3,
                                                        borderTopLeftRadius: 3,
                                                        backgroundColor: expenses ? '#e0474d' : '#3a9c68',
                                                        height: totalGraph
                                                            ? ((100 * item.dateTotals[3].total /
                                                                (totalGraph)) * 1.1)
                                                            : 0,
                                                        width: 23,
                                                        alignSelf: 'center',
                                                        position: 'relative',
                                                    }}
                                                />
                                                <View>
                                                    <Text style={{
                                                        color: '#0f3860',
                                                        fontFamily: fonts.regular,
                                                        fontSize: sp(13),
                                                        textAlign: 'center',
                                                    }}
                                                    >{AppTimezone.moment(item.dateTotals[3].date)
                                                        .format('MM/YYYY')}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={__inlineStyles.spsud4c}
                                    >
                                        {[1, 1, 1, 1, 1, 1, 1, 1].map((gr, i) => {
                                            return (
                                                <View
                                                    key={i}
                                                    style={__inlineStyles.s1o4py66}
                                                >
                                                    <View style={__inlineStyles.s1m5gxc}
                                                    >
                                                        {
                                                            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1].map((c, i1) => {
                                                                return (
                                                                    <View key={i1} style={__inlineStyles.s1bhp548}
                                                                    />
                                                                )
                                                            })
                                                        }
                                                    </View>
                                                </View>
                                            )
                                        })}
                                    </View>
                                </View>
                            )}
                        </View>
                    </Animated.View>
                    <View style={__inlineStyles.s1jgc2du}/>
                </Swipeable>
            </Fragment>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    ss4peku: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    s1e1ytaf: {
        width: 63,
        backgroundColor: '#e2e1e1',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%'
    },
    sbaxoka: {justifyContent: 'center', alignItems: 'center'},
    s1jgc2du: {
        width: '100%',
        height: 1,
        backgroundColor: '#f4f4f4',
    },
    s1an0yfu: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-start',
        height: 55,
        flex: 300,
    },
    s1a1x83k: {
        flex: 195,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-start',
        height: 55,
    },
    sylftq3: {
        flex: 123,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-start',
        height: 55,
    },
    s1urqcgg: {
        flex: 50,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-start',
        height: 55,
    },
    s1bwznco: {
        alignSelf: 'center',
        flexDirection: 'row-reverse',
        alignItems: 'flex-end',
        alignContent: 'center',
        justifyContent: 'center',
    },
    s19iwdbi: {
        height: 166,
        backgroundColor: '#f1f8fc',
    },
    s1pu7eqq: {
        flex: 1,
        position: 'absolute',
        top: 40,
        left: 0,
        right: 0,
        bottom: 5,
        zIndex: 2,
    },
    s1shdbf4: {
        width: 250,
        flexDirection: 'row-reverse',
        flex: 1,
        alignSelf: 'center',
    },
    shpm2r4: {
        flexDirection: 'column',
        flex: 1,
        justifyContent: 'flex-end',
    },
    spsud4c: {
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,
    },
    s1o4py66: {
        flexDirection: 'column',
        flex: 1,
        justifyContent: 'center',
    },
    s1m5gxc: {
        flexDirection: 'row',
        flex: 1,
        justifyContent: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e7ea',
    },
    s1bhp548: {
        flex: 1,
        borderRightWidth: 0.5,
        borderRightColor: '#e2e7ea',
        borderLeftWidth: 0.5,
        borderLeftColor: '#e2e7ea',
    }
});

export default connect(state => ({
    searchkey: state.searchkey,
}))(withTranslation()(AggregateDataTypeRow));
