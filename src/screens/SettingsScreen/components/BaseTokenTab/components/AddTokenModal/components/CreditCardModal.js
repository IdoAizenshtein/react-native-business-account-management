import { Image, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {Icon} from '@rneui/base'
import Modal from '../../../../../../../components/Modal/Modal'
import Checker from '../../../../../../../components/Checker/Checker'
import accountModalStyles from '../../../../../../../components/AccountsModal/AccountsModalStyles'
import {colors} from '../../../../../../../styles/vars'
import {CREDIT_CARD_ICONS, CREDIT_CARDS_CREDENTIALS_SCHEME,} from '../../../../../../../constants/bank'
import {sp} from '../../../../../../../utils/func'

class CreditCardModal extends PureComponent {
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
                    {Object.keys(CREDIT_CARDS_CREDENTIALS_SCHEME).map(cardId => {
                        const wrapperStyle = [
                            accountModalStyles.item,
                            accountModalStyles.itemRtl]
                        const isSelected = selectedId === cardId
                        if (isSelected) {
                            wrapperStyle.push(accountModalStyles.itemChecked)
                        }

                        return (
                            <View
                                key={cardId}
                                style={[
                                    accountModalStyles.itemsWrapper,
                                    accountModalStyles.itemsWrapperRtl]}
                            >
                                <TouchableOpacity
                                    style={wrapperStyle}
                                    onPress={this.handleChangeId(cardId)}
                                >
                                    <View style={accountModalStyles.checkerWrapper}>
                                        <Image source={CREDIT_CARD_ICONS[cardId].uri} style={__inlineStyles.s1108y0c}/>

                                        {isSelected && (
                                            <Checker
                                                isChecked
                                                hasBackground={false}
                                                iconStyle={{fontSize: sp(25)}}
                                                isDisabled={false}
                                            />
                                        )}
                                    </View>

                                    <View style={__inlineStyles.s105ezal}/>

                                    <Text style={accountModalStyles.itemText}>{t(
                                        `creditCardsName:${cardId}`)}</Text>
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
  s1108y0c: { width: 30,
                                            height: 19, },
  s105ezal: { marginHorizontal: 5 }
});

export default withTranslation()(CreditCardModal);
