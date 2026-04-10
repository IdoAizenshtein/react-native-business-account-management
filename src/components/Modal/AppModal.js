import {Modal as RNModal, Platform} from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {initialWindowMetrics, SafeAreaProvider, SafeAreaView,} from 'react-native-safe-area-context';

class AppModal extends PureComponent {
    render() {
        const {
            children,
            ...rest
        } = this.props;

        return (
            <RNModal
                {...rest}>
                <SafeAreaProvider initialMetrics={initialWindowMetrics}>
                    <SafeAreaView
                        edges={Platform.OS === 'ios' ? ['top'] : []}
                        style={{flex: 1, backgroundColor: 'transparent'}}>
                        {children}
                    </SafeAreaView></SafeAreaProvider>

            </RNModal>
        )
    }
}


export default withTranslation()(AppModal);