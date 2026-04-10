import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {Icon} from '@rneui/base'
import Modal from '../../../../../../../components/Modal/Modal'
import CustomIcon from '../../../../../../../components/Icons/Fontello'
import {colors} from '../../../../../../../styles/vars'
import styles from '../AccountEditModalStyles'
import tabStyles from '../../../../../components/BaseTokenTab/BaseTokenTabStyles'

class AccountRemoveConfirm extends PureComponent {
    render() {
        const {t, onClose, account, onSubmit} = this.props

        return (
            <Modal
                isOpen
                title={t('settings:bankAccountsTab:deletingBankAccount')}
                onRightPress={onClose}
                rightComponent={<Icon name="chevron-right" size={30}
                                      color={colors.white}/>}
            >
                <ScrollView
                    style={styles.confirmRemoveModalBody}
                    contentContainerStyle={styles.confirmRemoveContainer}
                >
                    <CustomIcon
                        name="exclamation-triangle"
                        size={45}
                        style={__inlineStyles.sfob7q7}
                        color={colors.red2}
                    />

                    <Text style={styles.confirmRemoveTitle1}>
                        {t('settings:bankAccountsTab:deleteAccountName',
                            {tokenName: account.accountNickname})}
                    </Text>

                    <Text style={styles.confirmRemoveDesc1}>{t(
                        'settings:bankAccountsTab:deleteAccountDesc')}</Text>

                    <TouchableOpacity style={tabStyles.modalBtn} onPress={onClose}>
                        <Text style={tabStyles.modalBtnText}>{t('common:cancel')}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={onSubmit}>
                        <Text style={tabStyles.modalLinkText}>{t(
                            'settings:bankAccountsTab:deletingAccount')}</Text>
                    </TouchableOpacity>
                </ScrollView>
            </Modal>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  sfob7q7: { marginBottom: 20 }
});

export default withTranslation()(AccountRemoveConfirm);
