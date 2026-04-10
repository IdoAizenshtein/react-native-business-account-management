/* eslint-disable react/no-unstable-nested-components */
import {Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {Fragment, PureComponent} from 'react'
import {getFormattedValueArray, sp} from '../../../../utils/func'
import {colors, fonts} from '../../../../styles/vars'

import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {getDocumentStorageDataApi} from '../../../../api'
import {Icon} from '@rneui/base'
import CustomIcon from '../../../../components/Icons/Fontello'
import AppTimezone from '../../../../utils/appTimezone'

import SlidePictures from './SlidePictures'
import {connect} from 'react-redux'

const win = Dimensions.get('window')

const Screen = {
    width: win.width,
    height: win.height - 75,
}

const styles = StyleSheet.create({
    panelContainer: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999999,
    },
    panel: {
        height: Screen.height + 280,
        paddingBottom: 20,
        paddingTop: 14,
        paddingHorizontal: 10,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: 'black',
        shadowOffset: {width: 0, height: 0},
        shadowRadius: 5,
        shadowOpacity: 0.4,
    },
    panelHeader: {
        height: 15,
        paddingBottom: 10,
        alignItems: 'center',
    },
    panelHandle: {
        width: 54,
        height: 5,
        borderRadius: 4,
        backgroundColor: '#cdcdcd',
    },
    panelTitle: {
        height: 28,
        color: '#022258',
        fontSize: sp(20),
        fontFamily: fonts.semiBold,
        textAlign: 'center',
    },
    panelSubtitle: {
        fontSize: sp(16),
        height: 28,
        color: '#229f88',
        marginBottom: 10,
        textAlign: 'center',
    },
    panelButton: {
        padding: 20,
        borderRadius: 10,
        backgroundColor: '#459FED',
        alignItems: 'center',
        marginVertical: 10,
    },
    panelButtonTitle: {
        fontSize: sp(17),
        fontWeight: 'bold',
        color: 'white',
    },
})

class FileSlider extends PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            currentOpenItemIndex: null,
            file: false,
            inProgressSnap: false,
            inProgressGetPic: true,
            imagesArr: [],
        }
        this._deltaY = new Animated.Value(0)
    }

    componentDidUpdate(prevProps) {
        if (this.props && this.props.file && this.props.file !== prevProps.file) {
            this.setState({file: JSON.parse(JSON.stringify(this.props.file))}, () => {
                this.getDocumentStorageData()
            })
            if (this.listRef && this.listRef.snapToIndex) {
                this.listRef.snapToIndex(0)
            }
        }
        if (this.props && this.props.file === false && prevProps.file) {
            if (this.listRef && this.listRef.close) {
                this.listRef.close()
            }
        }
    }

    getDocumentStorageData = () => {
        this.setState({
            inProgressGetPic: true,
        })
        const {file} = this.state
        getDocumentStorageDataApi.post({
            body: [file.fileId],
        })
            .then((img) => {
                // console.log('--------img-------', img)
                console.log(img[file.fileId][0].contentUrl)
                this.setState({
                    inProgressGetPic: false,
                    imagesArr: img[file.fileId],
                })
                this.props.setFileImgs(img[file.fileId])
            })
            .catch(() => {

            })
    }

    componentDidMount() {
    }

    closeSheet = () => {
        if (this.listRef && this.listRef.close) {
            this.listRef.close()
        } else if (this.listRef && this.listRef.snapToIndex) {
            this.listRef.snapToIndex(1)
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
        } else if (index === -1) {
            // console.log('Close')
            this.setState({
                currentOpenItemIndex: null,
            })
            this.props.closeBottomSlideFile()
        }
    }

    handleSetRef = (ref) => {
        this.listRef = ref
    }

    _onScroll(e) {
        const offset = e.nativeEvent.contentOffset.y
        if (offset < 0) {
            this.setState({
                inProgressSnap: true,
            })
            if (this.scrollViewTop) {
                this.scrollViewTop.scrollTo({animated: false, y: 0, x: 0})
            }
            if (this.listRef && this.listRef.snapToIndex) {
                this.listRef.snapToIndex(1)
            }
            setTimeout(() => {
                this.setState({
                    inProgressSnap: false,
                })
            }, 30)
        }
    }

    openActionSheet = () => {
        this.props.bottomActionSheet()
    }

    render() {
        const {
            isRtl,
        } = this.props

        const {
            currentOpenItemIndex,
            inProgressSnap,
            file,
            inProgressGetPic,
            imagesArr,
        } = this.state

        return (
            <Fragment>
                <View style={[styles.panelContainer]} pointerEvents={'box-none'}>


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
                        snapPoints={[500, Screen.height - 70]}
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

                            <View style={__inlineStyles.s1dldhhn}>
                                {file && (
                                    <View>
                                        <View style={__inlineStyles.s1xviqyw}>
                                            <View
                                                style={__inlineStyles.ss9vyb5}>
                                                <Text
                                                    style={styles.panelTitle}>{file.name}</Text>
                                            </View>
                                            {file.details ? (
                                                <Text style={styles.panelSubtitle}>
                                                    {file.statusDesc === 'נקלט' ? 'החשבונית נקלטה' : 'החשבונית ממתינה לקליטה'}
                                                </Text>
                                            ) : (<View style={__inlineStyles.s1385wqd}/>)}
                                            <View style={__inlineStyles.se1fixz}/>
                                        </View>
                                    </View>
                                )}

                                <Animated.ScrollView
                                    contentContainerStyle={{}}
                                    ref={scrollViewTop => (this.scrollViewTop = scrollViewTop)}
                                    maximumZoomScale={0}
                                    decelerationRate={'fast'}
                                    disableIntervalMomentum
                                    disableScrollViewPanResponder
                                    directionalLockEnabled
                                    automaticallyAdjustContentInsets
                                    scrollEnabled={currentOpenItemIndex === 'Top' || (currentOpenItemIndex === 'Middle' && inProgressSnap)}
                                    showsVerticalScrollIndicator={false}
                                    scrollEventThrottle={1}
                                    onScroll={(e) => this._onScroll(e)}
                                >
                                    <View>
                                        <View style={__inlineStyles.s1xviqyw}>
                                            <View style={__inlineStyles.sr8yy3u}>
                                                <View style={__inlineStyles.s1ngf18z}>
                                                    <View style={__inlineStyles.s17mwudj}>
                                                        <CustomIcon name="calendar"
                                                                    size={20}
                                                                    color={'#022258'}/>
                                                    </View>
                                                    <View style={{}}>
                                                        <Text style={{
                                                            color: '#022258',
                                                            fontSize: sp(16),
                                                            fontFamily: fonts.regular,
                                                            textAlign: 'center',
                                                        }}>{'תאריך שליחה'}</Text>
                                                    </View>
                                                </View>
                                                <View style={{}}>
                                                    <Text style={{
                                                        color: '#022258',
                                                        fontSize: sp(16),
                                                        fontFamily: fonts.regular,
                                                        textAlign: 'center',
                                                    }}>{file.sendDate ? AppTimezone.moment(file.sendDate).format('DD/MM/YYYY') : ''}</Text>
                                                </View>
                                            </View>

                                            <View style={__inlineStyles.se1fixz}/>

                                            {file.details && (
                                                <Fragment>

                                                    <View style={__inlineStyles.sr8yy3u}>
                                                        <View style={__inlineStyles.s1ngf18z}>
                                                            <View style={__inlineStyles.s17mwudj}>
                                                                <CustomIcon name="calendar"
                                                                            size={20}
                                                                            color={'#022258'}/>
                                                            </View>
                                                            <View style={{}}>
                                                                <Text style={{
                                                                    color: '#022258',
                                                                    fontSize: sp(16),
                                                                    fontFamily: fonts.regular,
                                                                    textAlign: 'center',
                                                                }}>{'תאריך חשבונית'}</Text>
                                                            </View>
                                                        </View>
                                                        <View style={{}}>
                                                            <Text style={{
                                                                color: '#022258',
                                                                fontSize: sp(16),
                                                                fontFamily: fonts.regular,
                                                                textAlign: 'center',
                                                            }}>{file.invoiceDate ? AppTimezone.moment(file.invoiceDate).format('DD/MM/YYYY') : ''}</Text>
                                                        </View>
                                                    </View>

                                                    <View style={__inlineStyles.se1fixz}/>

                                                    <View style={__inlineStyles.sr8yy3u}>
                                                        <View style={__inlineStyles.s1ngf18z}>
                                                            <View style={__inlineStyles.s17mwudj}>
                                                                <CustomIcon name="asmachta-icon"
                                                                            size={20}
                                                                            color={'#022258'}/>
                                                            </View>
                                                            <View style={{}}>
                                                                <Text style={{
                                                                    color: '#022258',
                                                                    fontSize: sp(16),
                                                                    fontFamily: fonts.regular,
                                                                    textAlign: 'center',
                                                                }}>{'אסמכתא'}</Text>
                                                            </View>
                                                        </View>
                                                        <View style={{}}>
                                                            {file.asmachta !== null && (
                                                                <Text style={{
                                                                    color: '#022258',
                                                                    fontSize: sp(16),
                                                                    fontFamily: fonts.regular,
                                                                    textAlign: 'center',
                                                                }}>{file.asmachta}</Text>
                                                            )}
                                                        </View>
                                                    </View>

                                                    <View style={__inlineStyles.se1fixz}/>

                                                    <View style={__inlineStyles.sr8yy3u}>
                                                        <View style={__inlineStyles.s1ngf18z}>
                                                            <View style={__inlineStyles.s17mwudj}>
                                                                <CustomIcon name="money-ocr"
                                                                            size={20}
                                                                            color={'#022258'}/>
                                                            </View>
                                                            <View style={{}}>
                                                                <Text style={{
                                                                    color: '#022258',
                                                                    fontSize: sp(16),
                                                                    fontFamily: fonts.regular,
                                                                    textAlign: 'center',
                                                                }}>{'סכום כולל מע״מ'}</Text>
                                                            </View>
                                                        </View>
                                                        <View style={{}}>
                                                            {file.totalIncludeMaam !== null && (
                                                                <Text style={{
                                                                    color: '#022258',
                                                                    fontSize: sp(16),
                                                                    fontFamily: fonts.regular,
                                                                    textAlign: 'center',
                                                                }}>{getFormattedValueArray(file.totalIncludeMaam)[0]}.{getFormattedValueArray(file.totalIncludeMaam)[1]}</Text>
                                                            )}
                                                        </View>
                                                    </View>

                                                    <View style={__inlineStyles.se1fixz}/>
                                                </Fragment>
                                            )}

                                        </View>

                                        <View style={__inlineStyles.so4yq1p}>
                                            <SlidePictures
                                                imagesArr={imagesArr}
                                                isRtl={isRtl}
                                                parentIsOpen
                                                inProgress={inProgressGetPic}
                                            />
                                        </View>

                                    </View>
                                </Animated.ScrollView>
                            </View>
                        </BottomSheetView>
                    </BottomSheet>
                </View>

            </Fragment>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1dgmtjr: {zIndex: 999},
    sk7ry9m: {
        position: 'absolute',
        top: 10,
        right: 20,
    },
    s1dldhhn: {left: 0, right: 0, height: Screen.height - 90},
    s1xviqyw: {paddingHorizontal: 10,},
    ss9vyb5: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
    },
    s1385wqd: {height: 15, width: '100%'},
    se1fixz: {
        height: 1,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        width: '100%',
        backgroundColor: colors.gray30,
    },
    sr8yy3u: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'space-between',
        height: 45,
    },
    s1ngf18z: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
    },
    s17mwudj: {
        width: 30,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    so4yq1p: {
        flex: 1,
        marginHorizontal: 0,
        marginTop: 10,
        marginBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default connect()(FileSlider);
