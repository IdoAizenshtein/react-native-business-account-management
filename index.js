import 'react-native-gesture-handler';
import {AppRegistry, I18nManager, LogBox, Text, TextInput,} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

if (!__DEV__) {
    try {
        console.assert = () => {
        };
        console.info = () => {
        };
        console.log = () => {
        };
        console.warn = () => {
        };
        console.error = () => {
        };
        console.time = () => {
        };
        console.timeEnd = () => {
        };
    } catch (err) {
    }
} else {
}

Text.defaultProps = Text.defaultProps || {};
Text.defaultProps.allowFontScaling = false;

TextInput.defaultProps = TextInput.defaultProps || {};
TextInput.defaultProps.allowFontScaling = false;

I18nManager.forceRTL(false);
I18nManager.allowRTL(false);
LogBox.ignoreAllLogs(true);

AppRegistry.registerComponent(appName, () => App);