import {Modal, StyleSheet, Text, TouchableOpacity, View,} from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import CustomIcon from '../../components/Icons/Fontello'
import styles from './ModalStyles'
import {colors} from '../../styles/vars'
import {SafeAreaInsetsContext} from "react-native-safe-area-context";
import {SafeAreaView} from 'react-native-safe-area-context';

class AlertModal extends PureComponent {
    handleClose = () => {
    };

    render() {
        const {isOpen, text, onClose} = this.props

        return (
            <SafeAreaInsetsContext.Consumer>
                {insets => (
                    <Modal
                        animationType="fade"
                        visible={isOpen}
                        onRequestClose={this.handleClose}
                        transparent
                    >
                        <View
                            style={{
                                flex: 1,
                                paddingTop: insets?.top ?? 0,
                                paddingBottom: 0,
                                backgroundColor: '#818181'
                            }}
                        >
                            <View style={styles.modalInner}>
                                <TouchableOpacity style={styles.alertModalWrapper} onPress={onClose}>
                                    <SafeAreaView style={__inlineStyles.s1ioub4e}>
                                        <View style={styles.alertModalInner}>
                                            <View style={styles.alertModalCloseBtn}>
                                                <CustomIcon name="times" size={14} color={colors.blue8}/>
                                            </View>
                                            <Text style={styles.alertModalText}>{text}</Text>
                                        </View>
                                    </SafeAreaView>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Modal>
                )}
            </SafeAreaInsetsContext.Consumer>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1ioub4e: {flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%'}
});

export default withTranslation()(AlertModal);

