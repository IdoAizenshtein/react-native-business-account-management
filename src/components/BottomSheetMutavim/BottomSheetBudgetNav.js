/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-unused-vars */
import {Animated, Dimensions, Image, StyleSheet, Text, View} from 'react-native';
import Modal from '../../components/Modal/AppModal';
import React, {Fragment, PureComponent} from 'react'
import {setOpenedBottomSheet} from '../../redux/actions/user'
// import {connect} from 'react-redux'
import {withTranslation} from 'react-i18next'
import styles from './BottomSheetMutavimStyle'

import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {fonts} from '../../styles/vars'
import {Button} from '@rneui/base'
import {goTo, sp} from '../../utils/func'
import {budgetPopUpApi} from '../../api'

const Screen = {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height - 75,
}

class BottomSheetBudgetNav extends PureComponent {
    constructor(props) {
        super(props)

        this.state = {
            inProgressSnap: false,
            currentOpenItemIndexBottomSheet: null,
            _deltaY: new Animated.Value(0),
        }
    }

    componentDidMount() {
        setTimeout(() => {
            this.props.dispatch(setOpenedBottomSheet(false))
            this.setState({
                stateData: 3,
            })
            this.openBottomSheet()
        }, 20)
    }

    openBottomSheet = () => {
        const openIndex = 0;
        const tryOpen = () => {
            if (this.listRef) {
                if (typeof this.listRef.snapToIndex === 'function') {
                    this.listRef.snapToIndex(openIndex);
                    return;
                }
            }
            setTimeout(tryOpen, 50);
        };
        tryOpen();
    };
    close = () => {
        setTimeout(() => {
            if (this.listRefSheet && this.listRefSheet.close) {
                this.listRefSheet.close()
            }
        }, 20)
    };
    budgetPopUp = () => {
        const {company} = this.props
        budgetPopUpApi.post({
            body: {
                companyId: company.companyId,
                budgetPopUpType: company.budgetPopUpType,
                purchase: true,
            },
        })
            .then(() => {
                this.setState({
                    stateData: 4,
                }, () => {
                    this.listRefSheet.snapToIndex(1)
                })
            })
            .catch(() => {

            })
    };
    handleSetRefSheet = (ref) => {
        this.listRefSheet = ref
    };
    onDrawerSnap = async (states) => {
        const index = states?.nativeEvent?.index ?? states
        // console.log('index---', index)
        if (index === 0) {
            this.props.dispatch(setOpenedBottomSheet(true))
            // console.log('Top')
            this.setState({
                currentOpenItemIndexBottomSheet: 'Top',
            })
        } else if (index === 1) {
            // console.log('Middle')
            this.props.dispatch(setOpenedBottomSheet(true))

            this.setState({
                currentOpenItemIndexBottomSheet: 'Middle',
            })
        } else if (index === -1) {
            this.props.dispatch(setOpenedBottomSheet(false))

            this.setState({
                currentOpenItemIndexBottomSheet: null,
            })
            setTimeout(() => {
                this.props.close()
            }, 100)
        }
    };
    goBudget = () => {
        goTo(this.props.navigation, 'BUDGET')
    };

    bottomPress = () => {
        const {company} = this.props
        if (company.budgetExpiredDays > 0) {
            this.goBudget()
        } else {
            this.budgetPopUp()
        }
    };

    render() {
        const {
            inProgressSnap,
            currentOpenItemIndexBottomSheet,
            _deltaY,
            stateData,
        } = this.state
        return (
            <Modal
                animationType="none"
                transparent
                visible>
                <View style={[{
                    elevation: 99,
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 9999,
                }]} pointerEvents={'box-none'}>

                    <BottomSheet
                        ref={this.handleSetRefSheet}
                        index={-1}
                        use="spring"
                        onClose={this.close}
                        animationConfigs={{
                            damping: 80,
                            overshootClamping: true,
                            restDisplacementThreshold: 0.1,
                            restSpeedThreshold: 0.1,
                            stiffness: 500,
                        }}
                        snapPoints={[(stateData === 4 ? 150 : 430), Screen.height - 70]}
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
                            <View style={__inlineStyles.s1dldhfx}>
                                <Animated.ScrollView
                                    ref={scrollViewTop => (this.scrollViewTop = scrollViewTop)}
                                    maximumZoomScale={0}
                                    decelerationRate={'fast'}
                                    disableIntervalMomentum
                                    disableScrollViewPanResponder
                                    directionalLockEnabled
                                    automaticallyAdjustContentInsets={false}
                                    scrollEnabled={currentOpenItemIndexBottomSheet === 'Top' || (currentOpenItemIndexBottomSheet === 'Middle' && inProgressSnap)}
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
                                                        if (this.listRefSheet && this.listRefSheet.snapToIndex) {
                                                            this.listRefSheet.snapToIndex(1)
                                                        }
                                                        setTimeout(() => {
                                                            this.setState({
                                                                inProgressSnap: false,
                                                            })
                                                        }, 30)
                                                    }
                                                },
                                            })
                                    }>
                                    {(stateData === 3) && (<Fragment>
                                        <View style={__inlineStyles.s576qzv}>
                                            <View
                                                style={__inlineStyles.s1v7yllh}>
                                                <Image
                                                    style={__inlineStyles.s1cna7fk}
                                                    resizeMode="contain"
                                                    source={require('../../../assets/diamondWhite.png')}
                                                />
                                            </View>
                                        </View>
                                        <View
                                            style={__inlineStyles.s1xviqyw}>
                                            <View style={__inlineStyles.s1b3s5vf}>
                                                <Image
                                                    style={__inlineStyles.s1v1afj1}
                                                    resizeMode="contain"
                                                    source={require('../../../assets/logoBig.png')}
                                                />
                                                <Text style={{
                                                    marginBottom: 30,
                                                    color: '#022258',
                                                    fontSize: sp(25),
                                                    fontFamily: fonts.bold,
                                                    textAlign: 'center',
                                                }}>{'בונה עבורכם תקציב אוטומטי'}</Text>
                                            </View>

                                            <View
                                                style={__inlineStyles.sdbu3c}>
                                                <View style={__inlineStyles.sp1oovy}>
                                                    <View style={__inlineStyles.s1s9wyp2}>
                                                        <Image style={__inlineStyles.sqoo3m1}
                                                               source={require('../../../assets/checkBadget.png')}/>
                                                    </View>
                                                    <View style={__inlineStyles.s1eddt17}/>
                                                    <Text style={[{
                                                        fontSize: sp(18),
                                                        textAlign: 'right',
                                                        fontFamily: fonts.regular,
                                                        color: '#022258',
                                                    }]}>
                                                        {'מוצר מתקדם לניהול תקציב שנבנה במיוחד עבורכם'}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View
                                                style={__inlineStyles.sdbu3c}>
                                                <View style={__inlineStyles.sp1oovy}>
                                                    <View style={__inlineStyles.s1s9wyp2}>
                                                        <Image style={__inlineStyles.sqoo3m1}
                                                               source={require('../../../assets/checkBadget.png')}/>
                                                    </View>
                                                    <View style={__inlineStyles.s1eddt17}/>
                                                    <Text style={[{
                                                        fontSize: sp(18),
                                                        textAlign: 'right',
                                                        fontFamily: fonts.regular,
                                                        color: '#022258',
                                                    }]}>
                                                        {'התראות בזמן אמת על חריגות מהתקציב שהוגדר'}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View
                                                style={__inlineStyles.sdbu3c}>
                                                <View style={__inlineStyles.sp1oovy}>
                                                    <View style={__inlineStyles.s1s9wyp2}>
                                                        <Image style={__inlineStyles.sqoo3m1}
                                                               source={require('../../../assets/checkBadget.png')}/>
                                                    </View>
                                                    <View style={__inlineStyles.s1eddt17}/>
                                                    <Text style={[{
                                                        fontSize: sp(18),
                                                        textAlign: 'right',
                                                        fontFamily: fonts.regular,
                                                        color: '#022258',
                                                    }]}>
                                                        {'קטלוג אוטומטי על פי ההיסטוריה שלכם'}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View
                                                style={__inlineStyles.sdbu3c}>
                                                <View style={__inlineStyles.sp1oovy}>
                                                    <View style={__inlineStyles.s1s9wyp2}>
                                                        <Image style={__inlineStyles.sqoo3m1}
                                                               source={require('../../../assets/checkBadget.png')}/>
                                                    </View>
                                                    <View style={__inlineStyles.s1eddt17}/>
                                                    <Text style={[{
                                                        fontSize: sp(18),
                                                        textAlign: 'right',
                                                        fontFamily: fonts.regular,
                                                        color: '#022258',
                                                    }]}>
                                                        {'ניתוח קטגוריות, זיהוי מגמות והשוואתם לשנה הקודמת'}
                                                    </Text>
                                                </View>
                                            </View>

                                            <Button
                                                buttonStyle={{
                                                    marginTop: 35,
                                                    height: 42,
                                                    borderRadius: 6,
                                                    backgroundColor: '#f3ca35',
                                                    width: 241,
                                                    padding: 0,
                                                    alignItems: 'center',
                                                    alignSelf: 'center',
                                                    alignContent: 'center',
                                                    justifyContent: 'center',
                                                }}
                                                titleStyle={{
                                                    fontFamily: fonts.semiBold,
                                                    fontSize: sp(18),
                                                    textAlign: 'center',
                                                    color: '#022258',
                                                }}
                                                onPress={this.budgetPopUp}
                                                title={'לרכישה'}
                                            />

                                            <Text style={{
                                                marginTop: 40,
                                                color: '#022258',
                                                fontSize: sp(14),
                                                fontFamily: fonts.regular,
                                                textAlign: 'center',
                                            }}>{'בתוספת של 34 ש”ח כולל מע״מ בלבד לחודש'}</Text>
                                        </View>
                                    </Fragment>)}

                                    {(stateData === 4) &&
                                        (<Fragment>
                                            <View style={__inlineStyles.s1xviqyw}>
                                                <View style={__inlineStyles.s1tocp9m}>
                                                    <Image
                                                        style={__inlineStyles.somufds}
                                                        resizeMode="contain"
                                                        source={require('../../../assets/logo.png')}
                                                    />
                                                    <Text style={{
                                                        color: '#022258',
                                                        fontSize: sp(25),
                                                        fontFamily: fonts.bold,
                                                        textAlign: 'center',
                                                    }}>
                                                        {'תודה על הצטרפותכם'}
                                                    </Text>
                                                    <Text style={{
                                                        color: '#022258',
                                                        fontSize: sp(21.5),
                                                        fontFamily: fonts.regular,
                                                        textAlign: 'center',
                                                    }}>{'עשיתם עוד צעד לניהול פיננסי נכון ומוצלח'}</Text>
                                                </View>
                                            </View>
                                        </Fragment>)}

                                </Animated.ScrollView>

                            </View>
                        </BottomSheetView>
                    </BottomSheet>


                </View></Modal>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1dgmtjr: {zIndex: 999},
    s1dldhfx: {left: 0, right: 0, height: Screen.height - 70},
    s576qzv: {
        paddingHorizontal: 0,
        marginTop: 5,
    },
    s1v7yllh: {
        height: 32.5,
        flex: 1,
        backgroundColor: '#f3ca35',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1cna7fk: {
        height: 42 / 2,
        width: 52 / 2,
    },
    s1xviqyw: {paddingHorizontal: 10,},
    s1b3s5vf: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
    },
    s1v1afj1: {
        height: 31,
        marginBottom: 5,
    },
    sdbu3c: {
        paddingHorizontal: 25,
        marginBottom: 5,
        flex: 1,
        justifyContent: 'center',
    },
    sp1oovy: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
    },
    s1s9wyp2: {
        height: 34,
        alignSelf: 'flex-start',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
    },
    sqoo3m1: {
        alignSelf: 'center',
        resizeMode: 'contain',
        width: 29 / 2,
        height: 24 / 2,
    },
    s1eddt17: {paddingHorizontal: 6,},
    s1tocp9m: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
    },
    somufds: {height: 92,}
});

export default withTranslation()(BottomSheetBudgetNav);
