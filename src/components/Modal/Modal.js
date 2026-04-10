import {Modal as RNModal, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import styles from './ModalStyles'
import {initialWindowMetrics, SafeAreaProvider, SafeAreaView,} from 'react-native-safe-area-context';

class Modal extends PureComponent {
    static defaultProps = {
        animationType: 'fade',
        hardwareAccelerated: true,
        renderToHardwareTextureAndroid: false,
        needsOffscreenAlphaCompositing: false,
        visible: false,
        onShow: undefined,
        onRequestClose: undefined,
        title: '',
    };


    get headerLeft() {
        const {onLeftPress, leftComponent, leftText} = this.props

        return (
            onLeftPress && (
                <TouchableOpacity
                    onPress={onLeftPress}
                    hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                >
                    {leftComponent || <Text style={styles.headerBtnText}>{leftText || 'onLeftPress'}</Text>}
                </TouchableOpacity>
            )
        )
    }

    get headerRight() {
        const {onRightPress, rightComponent, rightText, activeOpacity} = this.props

        return (
            onRightPress && (
                <TouchableOpacity
                    activeOpacity={(!activeOpacity) ? 0.2 : 1}
                    onPress={onRightPress}
                    hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                >
                    {rightComponent || <Text
                        style={[styles.headerBtnText, {opacity: (!activeOpacity) ? 1 : 0.5}]}>{rightText || 'onRightPress'}</Text>}
                </TouchableOpacity>
            )
        )
    }

    handleClose = () => {
    };

    render() {
        const {
            visible,
            animationType,
            isOpen,
            title,
            children,
            onLeftPress,
            onRightPress,
            onRequestClose,
            onShow,
            hardwareAccelerated,
            renderToHardwareTextureAndroid,
            needsOffscreenAlphaCompositing
        } = this.props

        return (
            // <SafeAreaInsetsContext.Consumer>
            //     {insets => (
            <RNModal
                animationType={animationType ? animationType : 'fade'}
                hardwareAccelerated={hardwareAccelerated ?? true}
                visible={isOpen !== undefined ? isOpen : !!visible}
                transparent
                // statusBarTranslucent={true}
                onShow={() => {
                    if (onShow) {
                        onShow()
                    }
                }}
                onRequestClose={() => {
                    if (onRequestClose) {
                        onRequestClose()
                    }
                }}
            >
                <SafeAreaProvider initialMetrics={initialWindowMetrics}>
                    <SafeAreaView
                        edges={Platform.OS === 'ios' ? ['top'] : []}
                        style={{flex: 1, backgroundColor: 'transparent'}}
                    >
                        <View style={{flex: 1, backgroundColor: 'transparent'}}>
                            <View style={styles.modalInner}
                                  renderToHardwareTextureAndroid={renderToHardwareTextureAndroid}
                                  needsOffscreenAlphaCompositing={needsOffscreenAlphaCompositing}
                            >
                                {(title || onLeftPress || onRightPress) && (
                                    <View style={styles.modalHeader}>
                                        <View style={styles.leftHeaderPart}>
                                            {this.headerLeft}
                                        </View>

                                        <View style={styles.centerHeaderPart}>
                                            {title && <Text style={styles.modalTitle}>{title}</Text>}
                                        </View>

                                        <View style={styles.rightHeaderPart}>
                                            {this.headerRight}
                                        </View>
                                    </View>
                                )}
                                <View
                                    style={__inlineStyles.s1dzu8ds}>
                                    {children}
                                </View>
                            </View>
                        </View>
                    </SafeAreaView>
                </SafeAreaProvider>
            </RNModal>
            //     )}
            // </SafeAreaInsetsContext.Consumer>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1dzu8ds: {flex: 1}
});

export default withTranslation()(Modal);