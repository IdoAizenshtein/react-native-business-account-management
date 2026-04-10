import {Animated, Easing, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {Fragment} from 'react'
import {withTranslation} from 'react-i18next'
import AnimatedControlledRow from '../../../../components/DataRow/AnimatedControlledRow'
import styles from '../UploadingDocumentsStyles'
import {sp} from '../../../../utils/func'
import {fonts} from '../../../../styles/vars'
import CustomIcon from '../../../../components/Icons/Fontello'

class RowCompany extends AnimatedControlledRow {
    constructor(props) {
        super(props)

        this.initialHeight = 53.5
        this.maxHeight = this.initialHeight
        this.state = this.initialState
    }

    get initialState() {
        return {
            ...super.initialState,
            isOpen: this.props.isOpen,
        }
    }

    get renderScrollItem() {
        const {item, openCameraAndCameraRoll, oneRow, getFolders} = this.props

        return (
            <View style={{
                height: oneRow ? 'auto' : 94,
                overflow: 'hidden',
                paddingTop: oneRow ? 15 : 0,
            }}>

                <View style={__inlineStyles.s1snzofr}>
                    {!oneRow && (
                        <View style={__inlineStyles.s4czdmo}/>
                    )}

                    <View style={{
                        flex: 319.5,
                        flexDirection: 'row',
                        alignItems: 'flex-end',
                        justifyContent: oneRow ? 'center' : 'flex-end',
                    }}>
                        <Text style={{
                            paddingHorizontal: 6,
                            fontSize: oneRow ? sp(20) : sp(15.5),
                            color: '#022258',
                            fontFamily: fonts.regular,
                        }}>
                            מה ברצונך לדווח -
                        </Text>
                    </View>
                </View>

                <View style={{
                    flexDirection: 'row-reverse',
                    height: oneRow ? 'auto' : 80,
                    paddingTop: oneRow ? 45 : 0,
                }}>
                    {!oneRow && (
                        <View style={__inlineStyles.s4czdmo}/>
                    )}

                    <View style={__inlineStyles.syhh8h8}>
                        <TouchableOpacity
                            style={__inlineStyles.sb5q3nn}
                            onPress={openCameraAndCameraRoll(item, true)}>
                            <View style={{
                                width: oneRow ? 60 : 36,
                                height: oneRow ? 60 : 36,
                                alignItems: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                                alignSelf: 'center',
                                flexDirection: 'column',
                                borderRadius: oneRow ? 30 : 18,
                                backgroundColor: '#cd1010',
                            }}>
                                <CustomIcon
                                    style={{
                                        marginRight: oneRow ? -8 : -5,
                                    }}
                                    name={'expense-press'}
                                    size={oneRow ? 34 : 22}
                                    color={'#ffffff'}/>
                            </View>
                            <Text style={{
                                fontSize: sp(oneRow ? 18 : 15),
                                color: '#022258',
                                fontFamily: oneRow ? fonts.regular : fonts.light,
                            }}>{'הוצאה'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={__inlineStyles.sb5q3nn}
                            onPress={openCameraAndCameraRoll(item, false)}>
                            <View style={{
                                width: oneRow ? 60 : 36,
                                height: oneRow ? 60 : 36,
                                alignItems: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                                alignSelf: 'center',
                                flexDirection: 'column',
                                borderRadius: oneRow ? 30 : 18,
                                backgroundColor: '#229f88',
                            }}>
                                <CustomIcon
                                    style={{
                                        marginRight: oneRow ? -8 : -5,
                                    }}
                                    name={'income-press'}
                                    size={oneRow ? 34 : 22}
                                    color={'#ffffff'}/>
                            </View>
                            <Text style={{
                                fontSize: sp(oneRow ? 18 : 15),
                                color: '#022258',
                                fontFamily: oneRow ? fonts.regular : fonts.light,
                            }}>{'הכנסה'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={__inlineStyles.sb5q3nn}
                            onPress={getFolders(item)}>
                            <View style={{
                                width: oneRow ? 60 : 36,
                                height: oneRow ? 60 : 36,
                                alignItems: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                                alignSelf: 'center',
                                flexDirection: 'column',
                                borderRadius: oneRow ? 30 : 18,
                                backgroundColor: '#818080',
                            }}>
                                <CustomIcon
                                    name={'other-press'}
                                    size={oneRow ? 34 : 22}
                                    color={'#ffffff'}/>
                            </View>
                            <Text style={{
                                fontSize: sp(oneRow ? 18 : 15),
                                color: '#022258',
                                fontFamily: oneRow ? fonts.regular : fonts.light,
                            }}>{'אחר'}</Text>
                        </TouchableOpacity>
                    </View>

                    {!oneRow && (
                        <View style={__inlineStyles.s4czdmo}/>
                    )}

                </View>
            </View>
        )
    }

    setMaxHeightAll = (e) => {
        this.setMaxHeight(e)

        const {isOpen} = this.props
        if (isOpen) {
            setTimeout(() => {
                const {height} = this.state
                height.setValue(this.maxHeight + this.minHeight)
                Animated.timing(height, {
                    toValue: this.maxHeight + this.minHeight,
                    duration: 200,
                    easing: Easing.ease,
                    useNativeDriver: false,
                }).start()
            }, 20)
        } else {
            setTimeout(() => {
                const {height} = this.state
                const initialValue = height.__getValue()
                height.setValue(initialValue)
                Animated.timing(height, {
                    toValue: this.minHeight,
                    duration: 200,
                    easing: Easing.ease,
                    useNativeDriver: false,
                }).start()
            }, 20)
        }
    }

    render() {
        const {
            item,
            onItemToggle,
            updateFavorite,
            oneRow,
        } = this.props

        const {height} = this.state

        return (
            <Fragment>
                {oneRow && (this.renderScrollItem)}
                {!oneRow && (
                    <Fragment>
                        <Animated.View style={[styles.container, {height}]}>
                            <TouchableOpacity
                                style={__inlineStyles.sz9c4t1}
                                onLayout={this.setMinHeight}
                                onPress={onItemToggle}>

                                <TouchableOpacity
                                    style={__inlineStyles.sxcc947}
                                    onPress={updateFavorite(item)}>
                                    {item.favorite
                                        ? <Image
                                            style={[{
                                                alignSelf: 'center',
                                                resizeMode: 'contain',
                                                width: 46 / 2,
                                                height: 41 / 2,
                                            }]}
                                            source={require('../../../../../assets/starActive.png')}
                                        />
                                        : <Image
                                            style={[{
                                                alignSelf: 'center',
                                                resizeMode: 'contain',
                                                width: 46 / 2,
                                                height: 41 / 2,
                                            }]}
                                            source={require('../../../../../assets/starBase.png')}
                                        />
                                    }
                                </TouchableOpacity>

                                <View style={__inlineStyles.slrnte1}>
                                    <Text style={{
                                        paddingRight: 6,
                                        fontSize: sp(18),
                                        color: '#022258',
                                        fontFamily: fonts.regular,
                                    }}>
                                        {item.companyName}
                                    </Text>
                                    <Text style={{
                                        paddingLeft: 6,
                                        fontSize: sp(18),
                                        color: '#022258',
                                        fontFamily: fonts.regular,
                                    }}>
                                        {item.companyHp}
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            <View onLayout={this.setMaxHeightAll}>
                                {this.renderScrollItem}
                            </View>
                        </Animated.View>
                        <View style={__inlineStyles.s1774vex}>
                            <View style={__inlineStyles.s4czdmo}/>

                            <View style={__inlineStyles.s1e2d67q}/>
                        </View>
                    </Fragment>
                )}
            </Fragment>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1snzofr: {
        flexDirection: 'row-reverse',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    s4czdmo: {flex: 26.5,},
    syhh8h8: {
        flex: 293,
        flexDirection: 'row-reverse',
        justifyContent: 'space-around',
        alignContent: 'center',
    },
    sb5q3nn: {
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
    },
    sz9c4t1: {
        height: 52.5,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-end',
    },
    sxcc947: {
        flexDirection: 'row-reverse',
        flex: 26.5,
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'flex-start',
    },
    slrnte1: {
        flex: 319.5,
        height: 50,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'space-between',
    },
    s1774vex: {
        flexDirection: 'row-reverse',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        flex: 1,
        height: 1,
    },
    s1e2d67q: {
        height: 1,
        backgroundColor: '#cdcdcd',
        flex: 319.5,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    }
});

export default withTranslation()(RowCompany);
