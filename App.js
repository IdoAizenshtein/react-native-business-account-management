import React, { PureComponent } from 'react';
import { Platform, StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { I18nextProvider } from 'react-i18next';
import { PersistGate } from 'redux-persist/integration/react';
import {
    SafeAreaProvider,
    SafeAreaView,
    initialWindowMetrics,
} from 'react-native-safe-area-context';
import GlobalFont from 'react-native-global-font';

import i18n from './src/locales/i18n';
import { persistor, store } from './src/redux/configureStore';
import AppDrawer from './src/navigator';
import Loader from './src/components/Loader/Loader';
import './src/locales/calendar';

const STATUS_COLOR = '#818181';

export default class App extends PureComponent {
    componentDidMount() {
        GlobalFont.applyGlobal('Assistant-Regular');
    }

    render() {
        const isAndroid = Platform.OS === 'android';
        const isA15Plus = isAndroid && Platform.Version >= 35;

        return (
            <GestureHandlerRootView style={{ flex: 1 }}>
                <I18nextProvider i18n={i18n}>
                    <Provider store={store}>
                        <PersistGate loading={<Loader overlay />} persistor={persistor}>
                            <SafeAreaProvider initialMetrics={initialWindowMetrics}>
                                {isAndroid ? (
                                    isA15Plus ? (
                                        <StatusBar
                                            translucent
                                            backgroundColor="transparent"
                                            barStyle="light-content"
                                        />
                                    ) : (
                                        <StatusBar
                                            translucent={false}
                                            backgroundColor={STATUS_COLOR}
                                            barStyle="light-content"
                                        />
                                    )
                                ) : (
                                    <StatusBar barStyle="dark-content" />
                                )}

                                {(Platform.OS === 'ios' || isA15Plus) && (
                                    <SafeAreaView
                                        edges={['top']}
                                        style={{
                                            backgroundColor:
                                                Platform.OS === 'ios' ? '#ffffff' : STATUS_COLOR,
                                        }}
                                    />
                                )}

                                <SafeAreaView
                                    edges={Platform.OS === 'ios' ? [] : ['bottom']}
                                    style={{
                                        flex: 1,
                                        backgroundColor: Platform.OS === 'ios' ? '#ffffff' : undefined,
                                    }}
                                >
                                    <AppDrawer />
                                </SafeAreaView>
                            </SafeAreaProvider>
                        </PersistGate>
                    </Provider>
                </I18nextProvider>
            </GestureHandlerRootView>
        );
    }
}
