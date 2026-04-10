import React, {PureComponent} from 'react'
import PropTypes from 'prop-types'
import {Animated, Easing, PanResponder, StyleSheet} from 'react-native'

export default class SwitchPro extends PureComponent {
    static propTypes = {
        width: PropTypes.number,
        height: PropTypes.number,
        circleSize: PropTypes.number,
        value: PropTypes.bool,
        disabled: PropTypes.bool,
        circleColorActive: PropTypes.any,
        circleColorInactive: PropTypes.any,
        backgroundActive: PropTypes.any,
        backgroundInactive: PropTypes.any,
        onAsyncPress: PropTypes.func,
        onSyncPress: PropTypes.func,
        style: PropTypes.oneOfType([PropTypes.object, PropTypes.array, PropTypes.number]),
        circleStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array, PropTypes.number]),
        circleInnerComponent: PropTypes.oneOfType([PropTypes.func, PropTypes.element]),
    }

    static defaultProps = {
        width: 40,
        height: 21,
        value: false,
        disabled: false,
        circleColorActive: 'white',
        circleColorInactive: 'white',
        backgroundActive: '#43d551',
        backgroundInactive: '#dddddd',
        onAsyncPress: (callback) => callback(true),
    }

    constructor(props) {
        super(props)
        const {width, height, value, circleSize} = props

        this.handlerSize = typeof circleSize === 'number' ? circleSize : (height - 2)
        this.offset = Math.max(0, width - this.handlerSize - 1)

        this.state = {
            value,
            toggleable: true,
            alignItems: value ? 'flex-end' : 'flex-start',
            handlerAnimation: new Animated.Value(this.handlerSize),
            // נשאר עם אותו פרוטוקול אינטרפולציה שלך (±1 לאמצע)
            switchAnimation: new Animated.Value(value ? -1 : 1),
            isTransitioning: false,
        }

        this._panResponder = PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onStartShouldSetPanResponderCapture: () => true,
            onMoveShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponderCapture: () => true,
            onPanResponderTerminationRequest: () => true,
            onPanResponderGrant: this._onPanResponderGrant,
            onPanResponderMove: this._onPanResponderMove,
            onPanResponderRelease: this._onPanResponderRelease,
        })
    }

    componentDidUpdate(prevProps) {
        if (
            prevProps.width !== this.props.width ||
            prevProps.height !== this.props.height ||
            prevProps.circleSize !== this.props.circleSize
        ) {
            const {width, height, circleSize} = this.props
            this.handlerSize = typeof circleSize === 'number' ? circleSize : (height - 2)
            this.offset = Math.max(0, width - this.handlerSize - 1)
            this.state.handlerAnimation.setValue(this.handlerSize)
        }

        if (prevProps.value !== this.props.value && typeof this.props.value !== 'undefined') {
            if (this.props.value !== this.state.value && !this.state.isTransitioning) {
                this.toggleSwitchToValue(true, this.props.value)
            }
        }
    }

    _onPanResponderGrant = () => {
        if (this.props.disabled || this.state.isTransitioning) return
        this.setState({toggleable: true})
        this.animateHandler(this.handlerSize * (6 / 5))
    }

    _onPanResponderMove = (_evt, gestureState) => {
        if (this.props.disabled || this.state.isTransitioning) return
        const {value, toggleable} = this.state
        const nextToggleable = value ? (gestureState.dx < 10) : (gestureState.dx > -10)
        if (nextToggleable !== toggleable) {
            this.setState({toggleable: nextToggleable})
        }
    }

    _onPanResponderRelease = () => {
        const {toggleable, isTransitioning} = this.state
        const {disabled, onAsyncPress, onSyncPress} = this.props
        if (disabled) return

        if (!toggleable || isTransitioning) {
            this.animateHandler(this.handlerSize)
            return
        }

        this._beginTransition()

        if (onSyncPress) {
            try {
                this.toggleSwitch(true, onSyncPress)
            } finally {
            }
        } else {
            let called = false
            onAsyncPress((result) => {
                if (called) return
                called = true
                this.toggleSwitch(result)
            })
        }
    }

    _beginTransition = () => {
        if (!this.state.isTransitioning) {
            this.setState({isTransitioning: true})
        }
    }

    _endTransition = () => {
        if (this.state.isTransitioning) {
            this.setState({isTransitioning: false})
        }
    }

    toggleSwitch = (result, callback = () => null) => {
        const {value} = this.state
        this.toggleSwitchToValue(result, !value, callback)
    }

    toggleSwitchToValue = (result, toValue, callback = () => null) => {
        const {switchAnimation, value} = this.state
        if (!result || toValue === value) {
            this.animateHandler(this.handlerSize, this._endTransition)
            return
        }

        this.animateHandler(this.handlerSize)
        this.animateSwitch(toValue, () => {
            this.setState(
                {value: toValue, alignItems: toValue ? 'flex-end' : 'flex-start'},
                () => {
                    callback(toValue)
                    switchAnimation.setValue(toValue ? -1 : 1)
                    this._endTransition()
                },
            )
        })
    }

    animateSwitch = (value, callback = () => null) => {
        const {switchAnimation} = this.state
        Animated.timing(switchAnimation, {
            toValue: value ? this.offset : -this.offset,
            duration: 200,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start(callback)
    }

    animateHandler = (value, callback = () => null) => {
        const {handlerAnimation} = this.state
        Animated.timing(handlerAnimation, {
            toValue: value,
            duration: 200,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start(callback)
    }

    render() {
        const {switchAnimation, handlerAnimation, alignItems, value} = this.state
        const {
            backgroundActive,
            backgroundInactive,
            width,
            height,
            circleColorActive,
            circleColorInactive,
            style,
            circleStyle,
            circleInnerComponent,
            ...rest
        } = this.props

        const interpolatedBackgroundColor = switchAnimation.interpolate({
            inputRange: value ? [-this.offset, -1] : [1, this.offset],
            outputRange: [backgroundInactive, backgroundActive],
            extrapolate: 'clamp',
        })

        const interpolatedCircleColor = switchAnimation.interpolate({
            inputRange: value ? [-this.offset, -1] : [1, this.offset],
            outputRange: [circleColorInactive, circleColorActive],
            extrapolate: 'clamp',
        })

        const circlePosition = (isOn) => {
            const modifier = isOn ? 1 : -1
            let position = modifier * -1
            if (circleStyle && circleStyle.borderWidth) position += modifier
            if (style && style.borderWidth) position += modifier
            return position
        }

        const interpolatedTranslateX = switchAnimation.interpolate({
            inputRange: value ? [-this.offset, -1] : [1, this.offset],
            outputRange: value
                ? [-this.offset, circlePosition(value)]
                : [circlePosition(value), this.offset],
            extrapolate: 'clamp',
        })

        const renderInner = () => {
            if (!circleInnerComponent) return null
            if (typeof circleInnerComponent === 'function') return circleInnerComponent(value)
            return circleInnerComponent
        }

        return (
            <Animated.View
                {...rest}
                {...this._panResponder.panHandlers}
                style={[
                    styles.container,
                    {
                        width,
                        height,
                        alignItems,
                        borderRadius: height / 2,
                        backgroundColor: interpolatedBackgroundColor,
                    },
                    style,
                ]}
            >
                <Animated.View
                    style={[
                        {
                            backgroundColor: interpolatedCircleColor,
                            width: handlerAnimation,
                            height: this.handlerSize,
                            borderRadius: height / 2,
                            transform: [{translateX: interpolatedTranslateX}],
                            alignItems: 'center',
                            justifyContent: 'center',
                        },
                        circleStyle,
                    ]}
                >
                    {renderInner()}
                </Animated.View>
            </Animated.View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        justifyContent: 'center',
    },
})
