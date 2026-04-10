import React, {PureComponent, forwardRef, memo } from 'react'
import {
    Dimensions,
    PixelRatio,
    Platform,
    StyleSheet,
    TextInput,
    TouchableNativeFeedback,
    TouchableOpacity,
    View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Ionicons'
import PropTypes from 'prop-types'

export const PREDEF_RES = {
    iphone7: {
        px: {width: 750, height: 1334},
        dp: {width: 375, height: 667},
    },
};

// create(designSize) => size => scaledSize
export function create(designSize = PREDEF_RES.iphone7.dp) {
    if (!designSize || typeof designSize.width !== 'number' || typeof designSize.height !== 'number') {
        throw new Error(
            'pixel-perfect compat | create: designSize must be an object {width:number, height:number}'
        );
    }

    const {width: winW, height: winH} = Dimensions.get('window'); // dp units
    const currentDiagDp = Math.hypot(winW, winH);

    // תמיכה ב-px או ב-dp בקלט (כמו בספרייה הישנה)
    const looksLikePx = designSize.width >= 1000 || designSize.height >= 1000;
    const designDp = looksLikePx
        ? {width: designSize.width / PixelRatio.get(), height: designSize.height / PixelRatio.get()}
        : designSize;

    const designDiagDp = Math.hypot(designDp.width, designDp.height);
    const proportion = currentDiagDp / designDiagDp;

    // מחזיר ערך ב-dp מעוגל לגריד פיקסלים – שומר על „מראה” זהה בין מכשירים
    return (size) => PixelRatio.roundToNearestPixel(proportion * size);
}

let calcSize = create(PREDEF_RES.iphone7.px)

function _handlePress(callback) {
    // שומר על ההתנהגות המקורית
    requestAnimationFrame(callback || (() => {}));
}

const Button = memo(forwardRef(function Button(props, ref) {
    const {
        disabled,
        style,
        onPress,
        children,
        // שדות רשות – לא משנים עיצוב אם לא שולחים אותם
        rippleColor = 'rgba(0,0,0,0.12)',
        rippleBorderless = false,
        useForeground = true,
        hitSlop,
        accessible,
        accessibilityRole,
        accessibilityLabel,
        testID,
    } = props;

    if (Platform.OS === 'ios') {
        return (
            <TouchableOpacity
                ref={ref}
                disabled={disabled}
                style={style}
                onPress={() => _handlePress(onPress)}
                hitSlop={hitSlop}
                accessible={accessible}
                accessibilityRole={accessibilityRole}
                accessibilityLabel={accessibilityLabel}
                testID={testID}
                // לא מגדיר activeOpacity – לא לשנות ויזואלית בלי צורך
            >
                {children}
            </TouchableOpacity>
        );
    }

    // ANDROID – נשארים עם TouchableNativeFeedback + עטיפת View כמו אצלך
    return (
        <TouchableNativeFeedback
            ref={ref}
            disabled={disabled}
            onPress={() => _handlePress(onPress)}
            background={TouchableNativeFeedback.Ripple(rippleColor, rippleBorderless)}
            useForeground={useForeground} // מאפשר ripple מעל ה-View כשהוא עם radius
            hitSlop={hitSlop}
            // נגישות
            accessible={accessible}
            accessibilityRole={accessibilityRole}
            accessibilityLabel={accessibilityLabel}
            testID={testID}
        >
            <View style={style}>
                {children}
            </View>
        </TouchableNativeFeedback>
    );
}));

Button.propTypes = {
    disabled: PropTypes.bool,
    style: PropTypes.any,
    onPress: PropTypes.func,
    children: PropTypes.node,
    rippleColor: PropTypes.string,
    rippleBorderless: PropTypes.bool,
    useForeground: PropTypes.bool,
    hitSlop: PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
    accessible: PropTypes.bool,
    accessibilityRole: PropTypes.string,
    accessibilityLabel: PropTypes.string,
    testID: PropTypes.string,
};

Button.defaultProps = {
    onPress: () => {},
};

export default class NumericInput extends PureComponent {
    constructor(props) {
        super(props)
        const noInitSent = props.initValue !== 0 && !props.initValue
        this.state = {
            value: noInitSent ? (props.value ? props.value : 0) : props.initValue,
            lastValid: noInitSent ? (props.value ? props.value : 0) : props.initValue,
            stringValue: (noInitSent ? (props.value ? props.value : 0) : props.initValue).toString(),
        }
        this.ref = null
    }

    componentDidUpdate() {
        const initSent = !(this.props.initValue !== 0 && !this.props.initValue);
        if (this.props.initValue !== this.state.value && initSent) {
            this.setState({
                value: this.props.initValue,
                lastValid: this.props.initValue,
                stringValue: this.props.initValue.toString()
            });
        }
    }

    inc = () => {
        let value = this.props.value && (typeof this.props.value === 'number') ? this.props.value : this.state.value
        if (this.props.maxValue === null || (value + this.props.step < this.props.maxValue)) {
            value = (value + this.props.step).toFixed(12)
            value = this.props.valueType === 'real' ? parseFloat(value) : parseInt(value)
            this.setState({value, stringValue: value.toString()})
        } else if (this.props.maxValue !== null) {
            this.props.onLimitReached(true, 'Reached Maximum Value!')
            value = this.props.maxValue
            this.setState({value, stringValue: value.toString()})
        }
        if (value !== this.props.value)
            this.props.onChange && this.props.onChange(Number(value))
    }

    dec = () => {
        let value = this.props.value && (typeof this.props.value === 'number') ? this.props.value : this.state.value
        if (this.props.minValue === null || (value - this.props.step > this.props.minValue)) {
            value = (value - this.props.step).toFixed(12)
            value = this.props.valueType === 'real' ? parseFloat(value) : parseInt(value)
        } else if (this.props.minValue !== null) {
            this.props.onLimitReached(false, 'Reached Minimum Value!')
            value = this.props.minValue
        }
        if (value !== this.props.value)
            this.props.onChange && this.props.onChange(Number(value))
        this.setState({value, stringValue: value.toString()})
    }

    isLegalValue = (value, mReal, mInt) =>
        value === '' ||
        (((this.props.valueType === 'real' && mReal(value)) || (this.props.valueType !== 'real' && mInt(value))) &&
            (this.props.maxValue === null || (parseFloat(value) <= this.props.maxValue)) &&
            (this.props.minValue === null || (parseFloat(value) >= this.props.minValue)))

    realMatch = (value) => value && value.match(/-?\d+(\.(\d+)?)?/) && value.match(/-?\d+(\.(\d+)?)?/)[0] === value.match(/-?\d+(\.(\d+)?)?/).input
    intMatch = (value) => value && value.match(/-?\d+/) && value.match(/-?\d+/)[0] === value.match(/-?\d+/).input

    onChange = (value) => {
        let currValue = typeof this.props.value === 'number' ? this.props.value : this.state.value
        if ((value.length === 1 && value === '-') || (value.length === 2 && value === '0-')) {
            this.setState({stringValue: '-'});
            return
        }
        if ((value.length === 1 && value === '.') || (value.length === 2 && value === '0.')) {
            this.setState({stringValue: '0.'});
            return
        }
        if ((value.charAt(value.length - 1) === '.')) {
            this.setState({stringValue: value});
            return
        }
        let legal = this.isLegalValue(value, this.realMatch, this.intMatch)
        if (legal) this.setState({lastValid: value})

        if (!legal && !this.props.validateOnBlur) {
            if (this.ref) {
                this.ref.blur()
                setTimeout(() => {
                    this.ref.clear()
                    setTimeout(() => {
                        this.props.onChange && this.props.onChange(currValue - 1)
                        this.setState({value: currValue - 1}, () => {
                            this.setState({value: currValue, legal})
                            this.props.onChange && this.props.onChange(currValue)
                        })
                    }, 10)
                }, 15)
                setTimeout(() => this.ref.focus(), 20)
            }
        } else if (!legal && this.props.validateOnBlur) {
            this.setState({stringValue: value})
            let parsedValue = this.props.valueType === 'real' ? parseFloat(value) : parseInt(value)
            parsedValue = isNaN(parsedValue) ? 0 : parsedValue
            if (parsedValue !== this.props.value)
                this.props.onChange && this.props.onChange(parsedValue)
            this.setState({value: parsedValue, legal, stringValue: parsedValue.toString()})
        } else {
            this.setState({stringValue: value})
            let parsedValue = this.props.valueType === 'real' ? parseFloat(value) : parseInt(value)
            parsedValue = isNaN(parsedValue) ? 0 : parsedValue
            if (parsedValue !== this.props.value)
                this.props.onChange && this.props.onChange(parsedValue)
            this.setState({value: parsedValue, legal, stringValue: parsedValue.toString()})
        }
    }

    onBlur = () => {
        let match = this.state.stringValue.match(/-?[0-9]\d*(\.\d+)?/)
        let legal = match && match[0] === match.input &&
            ((this.props.maxValue === null || (parseFloat(this.state.stringValue) <= this.props.maxValue)) &&
                (this.props.minValue === null || (parseFloat(this.state.stringValue) >= this.props.minValue)))

        if (!legal) {
            if (this.props.minValue !== null && (parseFloat(this.state.stringValue) <= this.props.minValue)) {
                this.props.onLimitReached(true, 'Reached Minimum Value!')
            }
            if (this.props.maxValue !== null && (parseFloat(this.state.stringValue) >= this.props.maxValue)) {
                this.props.onLimitReached(false, 'Reached Maximum Value!')
            }
            if (this.ref) {
                this.ref.blur()
                setTimeout(() => {
                    this.ref.clear()
                    setTimeout(() => {
                        this.props.onChange && this.props.onChange(this.state.lastValid)
                        this.setState({value: this.state.lastValid}, () => {
                            this.setState({value: this.state.lastValid, stringValue: this.state.lastValid.toString()})
                            this.props.onChange && this.props.onChange(this.state.lastValid)
                        })
                    }, 10)
                }, 15)
                setTimeout(() => this.ref.focus(), 50)
            }
        }
        this.props.onBlur && this.props.onBlur()
    }

    onFocus = () => {
        this.setState({lastValid: this.state.value})
        this.props.onFocus && this.props.onFocus()
    }

    render() {
        const editable = this.props.editable
        const sepratorWidth = (typeof this.props.separatorWidth === 'undefined') ? this.props.sepratorWidth : this.props.separatorWidth
        const borderColor = this.props.borderColor
        const iconStyle = [style.icon, this.props.iconStyle]
        const totalWidth = this.props.totalWidth
        const totalHeight = this.props.totalHeight ? this.props.totalHeight : (totalWidth * 0.4)
        const inputWidth = (totalWidth * 0.4)
        const borderRadiusTotal = totalHeight * 0.18
        const fontSize = totalHeight * 0.38
        const textColor = this.props.textColor
        const maxReached = this.state.value === this.props.maxValue
        const minReached = this.state.value === this.props.minValue

        const inputContainerStyle =
            [style.inputContainerPlusMinus, {width: totalWidth, height: totalHeight, borderColor: borderColor},
                this.props.rounded ? {borderRadius: borderRadiusTotal} : {}, this.props.containerStyle]

        const inputStyle =
            [style.inputPlusMinus, {
                width: inputWidth,
                height: totalHeight,
                fontSize: fontSize,
                color: textColor,
                borderRightWidth: sepratorWidth,
                borderLeftWidth: sepratorWidth,
                borderLeftColor: borderColor,
                borderRightColor: borderColor
            },
                this.props.inputStyle]

        const rightButtonStyle = [
            {
                position: 'absolute',
                zIndex: -1,
                right: 0,
                height: totalHeight - 2,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 0,
                backgroundColor: this.props.rightButtonBackgroundColor,
                width: (totalWidth - inputWidth) / 2
            },
            this.props.rounded ? {
                borderTopRightRadius: borderRadiusTotal,
                borderBottomRightRadius: borderRadiusTotal
            } : {}
        ]

        const leftButtonStyle = [
            {
                position: 'absolute',
                zIndex: -1,
                left: 0,
                height: totalHeight - 2,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: this.props.leftButtonBackgroundColor,
                width: (totalWidth - inputWidth) / 2,
                borderWidth: 0
            },
            this.props.rounded ? {
                borderTopLeftRadius: borderRadiusTotal,
                borderBottomLeftRadius: borderRadiusTotal
            } : {}
        ]

        const inputWraperStyle = {
            alignSelf: 'center',
            borderLeftColor: borderColor,
            borderLeftWidth: sepratorWidth,
            borderRightWidth: sepratorWidth,
            borderRightColor: borderColor
        }

        // === EXACT plus-minus JSX from your "else return (...)" ===
        return (
            <View style={inputContainerStyle}>
                <Button onPress={this.dec} style={leftButtonStyle}>
                    <Icon name='remove' size={fontSize}
                          style={[...iconStyle, maxReached ? this.props.reachMaxDecIconStyle : {}, minReached ? this.props.reachMinDecIconStyle : {}]}/>
                </Button>
                <View style={[inputWraperStyle]}>
                    <TextInput
                        {...this.props.extraTextInputProps}
                        editable={editable}
                        returnKeyType='done'
                        underlineColorAndroid='rgba(0,0,0,0)'
                        keyboardType='numeric'
                        value={this.state.stringValue}
                        onChangeText={this.onChange}
                        style={inputStyle}
                        ref={ref => this.ref = ref}
                        onBlur={this.onBlur}
                        onFocus={this.onFocus}
                    />
                </View>
                <Button onPress={this.inc} style={rightButtonStyle}>
                    <Icon name='add' size={fontSize}
                          style={[...iconStyle, maxReached ? this.props.reachMaxIncIconStyle : {}, minReached ? this.props.reachMinIncIconStyle : {}]}/>
                </Button>
            </View>
        )
    }
}

const style = StyleSheet.create({
    seprator: {
        backgroundColor: 'grey',
        height: calcSize(80),
    },
    inputContainerUpDown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderColor: 'grey',
        borderWidth: 1
    },
    inputContainerPlusMinus: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1
    },
    inputUpDown: {
        textAlign: 'center',
        padding: 0
    },
    inputPlusMinus: {
        textAlign: 'center',
        padding: 0
    },
    icon: {
        fontWeight: '900',
        backgroundColor: 'rgba(0,0,0,0)'
    },
    upDown: {
        alignItems: 'center',
        paddingRight: calcSize(15)
    }
})

// === propTypes & defaultProps identical ===
NumericInput.propTypes = {
    iconSize: PropTypes.number,
    borderColor: PropTypes.string,
    iconStyle: PropTypes.any,
    totalWidth: PropTypes.number,
    totalHeight: PropTypes.number,
    sepratorWidth: PropTypes.number,
    type: PropTypes.oneOf(['up-down', 'plus-minus']),
    valueType: PropTypes.oneOf(['real', 'integer']),
    rounded: PropTypes.any,
    textColor: PropTypes.string,
    containerStyle: PropTypes.any,
    inputStyle: PropTypes.any,
    initValue: PropTypes.number,
    onChange: PropTypes.func.isRequired,
    onLimitReached: PropTypes.func,
    value: PropTypes.number,
    minValue: PropTypes.number,
    maxValue: PropTypes.number,
    step: PropTypes.number,
    upDownButtonsBackgroundColor: PropTypes.string,
    rightButtonBackgroundColor: PropTypes.string,
    leftButtonBackgroundColor: PropTypes.string,
    editable: PropTypes.bool,
    reachMaxIncIconStyle: PropTypes.any,
    reachMaxDecIconStyle: PropTypes.any,
    reachMinIncIconStyle: PropTypes.any,
    reachMinDecIconStyle: PropTypes.any,
    extraTextInputProps: PropTypes.any,
    validateOnBlur: PropTypes.bool
}
NumericInput.defaultProps = {
    iconSize: calcSize(30),
    borderColor: '#d4d4d4',
    iconStyle: {},
    totalWidth: calcSize(220),
    sepratorWidth: 1,
    type: 'plus-minus',
    rounded: false,
    textColor: 'black',
    containerStyle: {},
    inputStyle: {},
    initValue: null,
    valueType: 'integer',
    value: null,
    minValue: null,
    maxValue: null,
    step: 1,
    upDownButtonsBackgroundColor: 'white',
    rightButtonBackgroundColor: 'white',
    leftButtonBackgroundColor: 'white',
    editable: true,
    validateOnBlur: true,
    reachMaxIncIconStyle: {},
    reachMaxDecIconStyle: {},
    reachMinIncIconStyle: {},
    reachMinDecIconStyle: {},
    onLimitReached: (isMax, msg) => {
    },
    extraTextInputProps: {}
}
