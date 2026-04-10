import { Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import React, {Fragment, PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import CustomIcon from '../../components/Icons/Fontello'
import {combineStyles as cs} from '../../utils/func'
import commonStyles from '../../styles/styles'
import styles from './FormInputStyles'
import {colors} from '../../styles/vars'
import AlertModal from '../Modal/AlertModal'

class ExtendableTextInput extends PureComponent {
    static defaultProps = {
        isInvalid: false,
        maxLength: 16,
    };

    constructor(props) {
        super(props)
        this.state = {isTooltipOpen: false}
    }

    handleToggleTooltip = () => this.setState({ isTooltipOpen: !this.state.isTooltipOpen })

    render() {
        const {isTooltipOpen} = this.state
        const {
            t,
            value,
            isInvalid,
            isChecked,
            isMarked,
            label,
            description,
            tooltip,
            maxLength,
            onCheck,
            ...textInputProps
        } = this.props

        if (!isChecked) {
            return (
                <TouchableOpacity style={styles.roundedInputWrapper} onPress={onCheck}>
                    <Text style={styles.expandedInputLabelText}>{label}</Text>
                </TouchableOpacity>
            )
        }

        return (
            <View style={cs(isInvalid, styles.expandedInputWrapper, styles.invalid)}>
                <View style={styles.expandedInputFirstRow}>
                    <CustomIcon name="ok" size={15} color={colors.blue8}/>

                    <View style={[commonStyles.row, commonStyles.alignItemsCenter]}>
                        {tooltip && (
                            <Fragment>
                                <TouchableOpacity
                                    style={styles.tooltipWrapper}
                                    onPress={this.handleToggleTooltip}
                                    hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                                >
                                    <Text style={styles.tooltipText}>i</Text>
                                </TouchableOpacity>
                                <View style={__inlineStyles.s105ezal}/>
                            </Fragment>
                        )}

                        {isMarked && (
                            <Fragment>
                                <View style={styles.expandedMarkWrapper}>
                                    <Text style={styles.expandedMarkText}>{t('common:recommended')}</Text>
                                </View>
                                <View style={__inlineStyles.s105ezal}/>
                            </Fragment>
                        )}

                        <Text style={[styles.expandedInputLabelText, commonStyles.semiBoldFont]}>{label}</Text>
                    </View>
                </View>

                <View style={__inlineStyles.s1frhgqk}>
                    <Text style={styles.expandedInputLabelText}>{description}</Text>

                    <TextInput
                        style={styles.expandedTextInput}
                        value={value}
                        autoCapitalize="none"
                        multiline={false}
                        autoCorrect={false}
                        underlineColorAndroid="transparent"
                        maxLength={maxLength}
                        {...textInputProps}
                    />

                    <Text style={styles.expandedInputCountText}>{`${value ? value.length : 0}/${maxLength}`}</Text>
                </View>

                {isTooltipOpen && (
                    <AlertModal
                        isOpen
                        onClose={this.handleToggleTooltip}
                        text={tooltip}
                    />
                )}
            </View>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  s105ezal: { marginHorizontal: 5 },
  s1frhgqk: { flex: 1, width: '100%' }
});

export default withTranslation()(ExtendableTextInput);
