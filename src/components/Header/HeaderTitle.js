import React, {PureComponent} from 'react'
import {Image, Text, View} from 'react-native'
import styles from './HeaderStyles'
import {withTranslation} from 'react-i18next'
import {fonts} from '../../styles/vars'
import {sp} from '../../utils/func'
import {connect} from 'react-redux'

class HeaderTitle extends PureComponent {
    render() {
        const {t, openedBottomSheet} = this.props

        return (
            <View style={{
                opacity: openedBottomSheet ? 0.2 : 1,
            }}>
                {!this.props.showTitle && (<Image
                    style={styles.logo}
                    source={require('../../../assets/logo.png')}
                />)}
                {this.props.showTitle && (<Text style={{
                    textAlign: 'center',
                    fontSize: sp(20),
                    color: '#ffffff',
                    fontFamily: fonts.semiBold,
                }}>{t('common:recommendation')}</Text>)}
            </View>
        )
    }
}

export default connect(state => ({
    openedBottomSheet: state.openedBottomSheet,
}))(withTranslation()(HeaderTitle));
