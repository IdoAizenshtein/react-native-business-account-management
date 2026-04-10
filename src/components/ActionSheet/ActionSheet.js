import React, {Children, cloneElement, Component,} from 'react';
import {
    Animated,
    BackHandler,
    Dimensions,
    Easing,
    ScrollView,
    StyleSheet,
    TouchableWithoutFeedback,
    View,
} from 'react-native';


import _ from 'lodash';
import {calculateSize} from './utils';

import Separator from './Separator';

// action sheet states
const ACTION_SHEET_OPENING = 'opening';
const ACTION_SHEET_OPENED = 'opened';
const ACTION_SHEET_CLOSING = 'closing';
const ACTION_SHEET_CLOSED = 'closed';

const DEFAULT_ANIMATION_DURATION = 180;

// action sheet positions
const INITIAL_POSITION_BOTTOM = -180;
const INITIAL_POSITION_TOP = 0;

// Back handler event

const styles = StyleSheet.create({
    containerTop: {
        flex: 1,
        position: 'absolute',
        backgroundColor: 'white',
        top: INITIAL_POSITION_TOP,
    },
    containerBottom: {
        flex: 1,
        position: 'absolute',
        backgroundColor: 'white',
        bottom: INITIAL_POSITION_BOTTOM,
    },
    container: {
        position: 'absolute',
        flex: 1,
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 9999999,
        elevation: 999999,
    },
    contentContainer: {
        flex: 1,
        position: 'absolute',
        backgroundColor: 'white',
    },
    scrollView: {},
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999999,
        elevation: 999999,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
});

// Props documentation
// onShow?: () => void
// onHide?: () => void
// show?: boolean
// animationDuration?: number
// overlayOpacity?: number
// position?: 'top' | 'bottom'
// style?: any
// onChange?: () => void
// multiple?: boolean
// showSeparator?: boolean
// showSelectedIcon?: boolean
// value?: any
// defaultValue?: any
// hideOnSelected?: boolean
// hideOnHardwareBackPress?: boolean
// children?: any
// scrollEnabled?: boolean

const defaultProps = {
    onShow: () => {
    },
    onHide: () => {
    },
    show: false,
    animationDuration: DEFAULT_ANIMATION_DURATION,
    overlayOpacity: 0.3,
    position: 'bottom',
    style: null,
    onChange: () => {
    },
    multiple: false,
    showSeparator: true,
    showSelectedIcon: true,
    value: null,
    defaultValue: null,
    hideOnSelceted: true,
    hideOnSelected: true,
    hideOnHardwareBackPress: true,
    children: null,
    scrollEnabled: true,
    maxHeight: Dimensions.get('window').height / 2,
};

class ActionSheet extends Component {


    static defaultProps = defaultProps

    constructor(props) {
        super(props);

        // const isTop = props.position === 'top';

        let initValue = (props.value || props.defaultValue);
        initValue = _.isArray(initValue)
            ? initValue
            : (initValue === null && []) || [initValue];

        this.state = {
            show: props.show,
            selectedData: initValue,
            transformOffsetY: new Animated.Value(100000),
            actionSheetState: ACTION_SHEET_CLOSED,
            actionSheetHeight: 0,
        };
    }

    componentDidMount() {
        if (this.props.show) {
            this.show();
        }

        this.backHandler = BackHandler.addEventListener('hardwareBackPress', this.hardwareBackPressHandler);
    }

    componentDidUpdate(prevProps) {
        if (this.props.show !== prevProps.show) {
            if (this.props.show) {
                this.show();
            } else {
                this.hide();
            }
        }

        if (this.props.value && !_.isEqual(this.props.value, prevProps.value)) {
            let selectedData = [];
            _.forEach(this.props.value, (value) => {
                if (!this.props.multiple && !_.isEmpty(selectedData)) {
                    return;
                }
                selectedData = [...selectedData, value];
            });
            this.setState({selectedData});
        }
    }

    componentWillUnmount() {
        if (this.backHandler) {
            this.backHandler.remove();
        }
        this.hide();
    }

    onOverlayPress = () => {
        if (this.state.actionSheetState === ACTION_SHEET_OPENED) {
            this.hide();
        }
    }

    setActionSheetState(toValue, callback = () => {
    }) {
        const {animationDuration: duration} = this.props;
        const isClosed = (this.state.actionSheetState === ACTION_SHEET_CLOSED);
        let actionSheetState = isClosed ? ACTION_SHEET_OPENING : ACTION_SHEET_CLOSING;

        this.setState({actionSheetState});

        Animated.timing(this.state.transformOffsetY, {
            toValue,
            duration,
            useNativeDriver: false,
            easing: Easing.inOut(Easing.quad),
        }).start(() => {
            const isClosing = (this.state.actionSheetState === ACTION_SHEET_CLOSING);
            actionSheetState = isClosing ? ACTION_SHEET_CLOSED : ACTION_SHEET_OPENED;

            this.setState({actionSheetState}, () => { callback(); })

        });
    }

    hardwareBackPressHandler = () => {
        const {hideOnHardwareBackPress} = this.props;

        if (hideOnHardwareBackPress && this.state.show) {
            this.hide();
            return true;
        }

        return false;
    }

    getActionSheetHeight = (e) => {
        const height = e.nativeEvent.layout.height;
        if (height && height !== this.state.actionSheetHeight) {
            const isTop = this.props.position === 'top';
            // let actionSheetHeight =
            this.setState({
                transformOffsetY: new Animated.Value(isTop ? -height : height),
                actionSheetHeight: height,
            });
        }
    }

    show = (callback = () => {
    }) => {
        if (_.includes([ACTION_SHEET_OPENING, ACTION_SHEET_OPENED], this.state.actionSheetState)) {
            return;
        }

        const {onShow, position} = this.props;
        const initialPosition = position === 'top'
            ? 0
            : -180;

        this.setState({show: true}, () => {
            this.setActionSheetState(initialPosition, () => {
                onShow();
                callback();
            });
        })
    }

    hide = (callback = () => {
    }) => {
        if (_.includes([ACTION_SHEET_CLOSING, ACTION_SHEET_CLOSED], this.state.actionSheetState)) {
            return;
        }
        const {onHide, position} = this.props;
        const toPosition = position === 'top'
            ? -(this.state.actionSheetHeight)
            : this.state.actionSheetHeight;

        this.setActionSheetState(toPosition, () => {
            this.setState({show: false}, () => {
                onHide();
                callback();
            })
        });
    }

    onItemPress = (value, index) => {
        const {hideOnSelceted, hideOnSelected} = this.props;
        if (hideOnSelceted && hideOnSelected) {
            this.hide();
        }

        if (_.includes(_.values(this.state.selectedData), value)) {
            this.unselectItem(value, index);
            return;
        }

        this.selectItem(value, index);
    }

    selectItem(value, index) {
        const {multiple: isMultiSelect, onChange} = this.props;
        let selectedData = [];

        if (isMultiSelect) {
            selectedData = [...this.state.selectedData];
        }

        selectedData = [...selectedData, value];
        this.setState({selectedData});
        onChange(value, index, selectedData);
    }

    unselectItem(value, index) {
        const {multiple: isMultiSelect, onChange} = this.props;
        let selectedData = [];

        if (isMultiSelect) {
            selectedData = [...this.state.selectedData];
            selectedData = _.without(selectedData, value);
        }

        this.setState({selectedData}, () => { onChange(value, index, selectedData); })

    }

    renderItems() {
        const {children, showSeparator, showSelectedIcon} = this.props;

        return Children.map(children, (child) => {
            let separator;
            const selectedIndex = _.indexOf(this.state.selectedData, child.props.value);

            if (showSeparator) {
                separator = <Separator/>;
            }

            const item = cloneElement(child, {
                index: selectedIndex,
                showSelectedIcon,
                selected: _.includes(this.state.selectedData, child.props.value),
                onPress: (_selectedValue, _selectedIndex) => {
                    child.props.onPress(_selectedValue, _selectedIndex);
                    this.onItemPress(_selectedValue, _selectedIndex);
                },
                textStyle: child.props.textStyle,
                style: child.props.style,
            });

            return (
                <View style={{flex: 1}}>
                    {item}
                    {separator}
                </View>
            );
        });
    }

    render() {
        const {
            position,
            style,
            maxHeight: _maxHeight,
            scrollEnabled,
        } = this.props;
        const {
            transformOffsetY,
            actionSheetHeight,
            show,
        } = this.state;

        const isTop = position === 'top';

        const width = {width: Dimensions.get('window').width};

        const itemsStyle = isTop
            ? {paddingTop: 30}
            : null;

        const actionSheetStyle = isTop
            ? styles.containerTop
            : styles.containerBottom;

        let scrollViewStyle;
        const maxHeight = calculateSize({height: _maxHeight}).height;
        if (actionSheetHeight > maxHeight) {
            scrollViewStyle = {height: maxHeight};
        }

        return (
            <>
                <TouchableWithoutFeedback onPress={this.onOverlayPress}>
                    <View
                        style={[
                            styles.overlay,
                            {
                                opacity: show ? 0.5 : 0,
                            }
                        ]}
                        pointerEvents={show ? 'auto' : 'none'}
                    />
                </TouchableWithoutFeedback>
                <View style={[styles.container]}>
                    <Animated.View
                        style={[
                            actionSheetStyle,
                            style,
                            width,
                            {
                                transform: [{translateY: transformOffsetY}],
                            },
                        ]}
                    >
                        <ScrollView style={[styles.scrollView, scrollViewStyle]} scrollEnabled={scrollEnabled}>
                            <View onLayout={this.getActionSheetHeight} style={itemsStyle}>
                                {this.renderItems()}
                            </View>
                        </ScrollView>
                    </Animated.View>
                </View>
            </>
        );
    }
}

export default ActionSheet;
