/* eslint-disable react/no-unstable-nested-components */
import React, {PureComponent} from 'react'
import {Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View,} from 'react-native'
import {sp} from '../../../../utils/func'
import {colors, fonts} from '../../../../styles/vars'

import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {CheckBox} from '@rneui/base'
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
        fontSize: sp(20),
        height: 28,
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

class FilterSlider extends PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            currentOpenItemIndex: null,
            folderNameListCopy: [],
            inProgressSnap: false,
        }
        this._deltaY = new Animated.Value(0)
    }

    componentDidUpdate(prevProps) {
        if (this.props && this.props.isOpen && this.props.isOpen !== prevProps.isOpen) {
            this.setState({folderNameListCopy: JSON.parse(JSON.stringify(this.props.folderNameList))})
            if (this.listRef && this.listRef.snapToIndex) {
                this.listRef.snapToIndex(0)
            }
        }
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
            this.props.closeFilterSheet()
        }
    }
    handleSetRef = (ref) => {
        this.listRef = ref
    }

    handleToggleFoldersName = (i) => () => {
        const {
            folderNameListCopy,
        } = this.state
        let folderNameList = JSON.parse(JSON.stringify(folderNameListCopy))
        const index = folderNameList.findIndex((it) => it.folderId === i.folderId)
        folderNameList[index].press = !folderNameList[index].press
        this.setState({
            folderNameListCopy: folderNameList,
        })
    }

    handleSaveFoldersName = () => {
        const {
            folderNameListCopy,
        } = this.state
        this.closeSheet()
        this.props.setItemsFilter(folderNameListCopy)
    }

    handleRemoveAllFoldersName = () => {
        const {
            folderNameListCopy,
        } = this.state
        let folderNameList = JSON.parse(JSON.stringify(folderNameListCopy))
        folderNameList.forEach(it => {
            it.press = false
        })
        this.setState({
            folderNameListCopy: folderNameList,
        })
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

    render() {
        const {
            currentOpenItemIndex,
            folderNameListCopy,
            inProgressSnap,
        } = this.state
        let lenFoldersNameCopy = folderNameListCopy.filter((it) => it.press === true).length

        return (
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
                        <View style={__inlineStyles.s19r8wqp}>
                            <View
                                style={__inlineStyles.s10zxz4k}>
                                <View>
                                    <TouchableOpacity
                                        hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                                        onPress={this.handleSaveFoldersName}>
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
                                        {'סינון לפי שם תיקייה'}
                                    </Text>
                                </View>
                                <View style={__inlineStyles.s18tm2po}>
                                    <TouchableOpacity
                                        activeOpacity={(lenFoldersNameCopy > 0) ? 0.2 : 1}
                                        hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                                        onPress={this.handleRemoveAllFoldersName}>
                                        <Text style={{
                                            color: lenFoldersNameCopy > 0 ? '#2aa1d9' : '#c2c3c3',
                                            fontSize: sp(15),
                                            fontFamily: fonts.regular,
                                        }}>
                                            {'הסר הכל'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <Animated.ScrollView
                                contentContainerStyle={{
                                    marginRight: 8,
                                    marginLeft: 15,
                                }}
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
                                onScroll={(e) => this._onScroll(e)}>
                                {folderNameListCopy.length > 0 && folderNameListCopy.map((f, i) => {
                                    return (
                                        <View key={i.toString()}
                                              style={__inlineStyles.s1r5w07i}>

                                            <View style={__inlineStyles.s1iwhzmv}>
                                                <CheckBox
                                                    containerStyle={{
                                                        backgroundColor: 'transparent',
                                                        left: 0,
                                                        margin: 0,
                                                        padding: 0,
                                                        borderWidth: 0,
                                                        right: 0,
                                                        width: '100%',
                                                        alignSelf: 'center',
                                                        alignItems: 'center',
                                                        alignContent: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                    textStyle={{
                                                        fontSize: sp(20),
                                                        color: colors.blue32,
                                                        fontWeight: 'normal',
                                                        textAlign: 'right',
                                                        fontFamily: fonts.regular,
                                                        right: 0,
                                                        left: 0,
                                                        justifyContent: 'space-between',
                                                        width: '87%',
                                                        margin: 0,
                                                        padding: 0,
                                                    }}
                                                    size={30}
                                                    left
                                                    title={f.folderName}
                                                    iconLeft
                                                    checkedColor={'#022258'}
                                                    uncheckedColor={'#ced7e0'}
                                                    iconType="material-community"
                                                    checkedIcon="checkbox-blank-circle"
                                                    uncheckedIcon="checkbox-blank-circle-outline"
                                                    checked={f.press}
                                                    onPress={this.handleToggleFoldersName(f)}
                                                />
                                            </View>

                                            <View style={__inlineStyles.s1x2v32p}/>
                                        </View>
                                    )
                                })}
                            </Animated.ScrollView>
                        </View>

                    </BottomSheetView>
                </BottomSheet>
            </View>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1dgmtjr: {zIndex: 999},
    s19r8wqp: {
        left: 0,
        right: 0,
        height: Screen.height - 90,
    },
    s10zxz4k: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        paddingHorizontal: 15,
        paddingBottom: 5,
    },
    s18tm2po: {marginTop: 30,},
    s1r5w07i: {
        height: 50,
        width: '100%',
    },
    s1iwhzmv: {
        height: 50,
        alignSelf: 'center',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
    },
    s1x2v32p: {
        height: 1,
        width: '100%',
        backgroundColor: colors.gray30,
    }
});

export default connect()(FilterSlider);
