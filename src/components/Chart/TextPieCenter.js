import { Text, View, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {fonts} from '../../styles/vars'
import {getFormattedValueArray, sp} from '../../utils/func'



const __inlineStyles = StyleSheet.create({
  s1u41s6q: { position: 'absolute',
                width: 88,
                left: 46,
                top: 68,
                zIndex: 11, }
});

export class TextPieCenter extends PureComponent {
    render() {
        const {
            selectedSlice,
        } = this.props
        const {label, value, income} = selectedSlice
        return (
            <View style={__inlineStyles.s1u41s6q}>
                <Text
                    style={{
                        textAlign: 'center',
                        color: '#0f3860',
                        fontFamily: fonts.bold,
                        fontSize: sp(16),
                    }}>
                    {`${label}`}
                </Text>
                <Text
                    style={{
                        textAlign: 'center',
                        color: (income) ? '#278754' : '#ef3636',
                        fontFamily: fonts.semiBold,
                        fontSize: sp(20),
                    }}>
                    {(value) ? `${getFormattedValueArray(value)[0]}` : '-'}
                </Text>
            </View>
        )
    }
}
