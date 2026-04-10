import { Animated, PanResponder, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'



const __inlineStyles = StyleSheet.create({
  s1pt9ni0: { flex: 1,
                backgroundColor: 'white', }
});

export default class UncontrolledDragAndSwipeArea extends PureComponent {
    constructor(props) {
        super(props)

        const {animate, onMove} = props

        this.panResponder = PanResponder.create({
            onStartShouldSetPanResponder: this.handleShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.handleShouldSetPanResponder,
            onPanResponderMove: Animated.event(
                [
                    null,
                    {
                        dx: animate.x,
                        dy: animate.y,
                    }],
                {useNativeDriver: true, listener: onMove},
            ),
            onPanResponderRelease: () => {
                if (!this.isPanResponderCanMove) {
                    return
                }
                Animated.spring(animate, {
                    toValue: {
                        x: 0,
                        y: 0,
                    },
                    friction: 10,
                    useNativeDriver: true,
                }).start()
            },
        })
    }

    get isPanResponderCanMove() {
        return this.props.isHeaderChartSliderPanEnable
    }

    handleShouldSetPanResponder = (e, gestureState) => {
        return e.nativeEvent.touches.length === 1 && !this.gestureIsPress(gestureState)
    };

    gestureIsPress = (gestureState) => {
        return Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5
    };

    render() {
        const {headerMaxHeight, headerMinHeight} = this.props
        const panHandlers = this.isPanResponderCanMove ? this.panResponder.panHandlers : {}

        return <Animated.View
            {...panHandlers}
            style={[__inlineStyles.s1pt9ni0, { height: headerMaxHeight - headerMinHeight }]}
        />
    }
}
