import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import { Icon } from '@rneui/base';
import Modal from '../../../../../../../components/Modal/Modal'
import tabStyles from '../../../BaseTokenTabStyles'
import styles from '../AddTokenModalStyles'
import {colors} from '../../../../../../../styles/vars'

class BlockedModal extends PureComponent {
    render() {
        const {t, title, onClose, onOpenBankSite} = this.props

        return (
            <Modal
                isOpen
                title={title}
                rightText={t('common:closing')}
                onRightPress={onClose}
            >
                <ScrollView
                    style={styles.infoModalBody}
                    contentContainerStyle={styles.infoModalContainer}
                >
                    <Icon
                        type="material-community"
                        name={'lock'}
                        size={40}
                        style={__inlineStyles.s81kvws}
                        color={colors.blue8}
                    />

                    <Text style={styles.infoModalTitle}>
                        {t('settings:bankAccountsTab:accountHasBlocked')}
                    </Text>

                    <Text style={styles.infoModalDesc}>
                        {t('settings:bankAccountsTab:accountHasBlockedDesc')}
                    </Text>

                    <TouchableOpacity style={tabStyles.modalBtn} onPress={onOpenBankSite}>
                        <Text style={tabStyles.modalBtnText}>{t(
                            'settings:bankAccountsTab:goToBankSite')}</Text>
                    </TouchableOpacity>
                </ScrollView>
            </Modal>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  s81kvws: { marginBottom: 30,
                            marginTop: 10, }
});

export default withTranslation()(BlockedModal);
