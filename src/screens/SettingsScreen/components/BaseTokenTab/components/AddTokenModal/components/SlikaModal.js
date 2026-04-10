import { Image, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {Icon} from '@rneui/base'
import Modal from '../../../../../../../components/Modal/Modal'
import Checker from '../../../../../../../components/Checker/Checker'
import accountModalStyles from '../../../../../../../components/AccountsModal/AccountsModalStyles'
import {colors} from '../../../../../../../styles/vars'
import {SLIKA_CREDENTIALS_SCHEME, SLIKA_ICONS} from '../../../../../../../constants/bank'
import {sp} from '../../../../../../../utils/func'

class SlikaModal extends PureComponent {
    handleChangeId = (cardId) => () => this.props.onChange(cardId)

    render() {
        const {t, onClose, selectedId, title} = this.props

        return (
            <Modal
                isOpen
                title={title}
                onRightPress={onClose}
                rightComponent={<Icon name="chevron-right" size={30}
                                      color={colors.white}/>}
            >
                <ScrollView
                    style={[
                        accountModalStyles.modalBodyRtl,
                        accountModalStyles.modalBodyRtl]}
                    contentContainerStyle={{paddingVertical: 20}}
                >
                    {Object.keys(SLIKA_CREDENTIALS_SCHEME).map(slikaId => {
                        const isSelected = selectedId === slikaId
                        const wrapperStyle = [
                            accountModalStyles.item,
                            accountModalStyles.itemRtl]
                        if (isSelected) {
                            wrapperStyle.push(accountModalStyles.itemChecked)
                        }

                        return (
                            <View
                                key={slikaId}
                                style={[
                                    accountModalStyles.itemsWrapper,
                                    accountModalStyles.itemsWrapperRtl]}
                            >
                                <TouchableOpacity
                                    style={wrapperStyle}
                                    onPress={this.handleChangeId(slikaId)}
                                >
                                    <View style={accountModalStyles.checkerWrapper}>
                                        <Image
                                            source={SLIKA_ICONS[slikaId].uri}
                                            style={__inlineStyles.s182i6ay}
                                        />

                                        {isSelected && (
                                            <Checker
                                                isChecked
                                                hasBackground={false}
                                                iconStyle={{fontSize: sp(25)}}
                                                isDisabled={false}
                                            />
                                        )}
                                    </View>

                                    <Text style={accountModalStyles.itemText}>
                                        {t(`clearingAgenciesName:${slikaId}`)}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )
                    })}
                </ScrollView>
            </Modal>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  s182i6ay: { width: 25,
                                                height: 25,
                                                resizeMode: 'contain', }
});

export default withTranslation()(SlikaModal);
