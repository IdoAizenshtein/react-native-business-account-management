import React, { PureComponent } from 'react';
import {View, Text, Pressable, StyleSheet, Dimensions} from 'react-native';
import ActionSheet, {  ScrollView } from 'react-native-actions-sheet';
import {withSafeAreaInsets} from 'react-native-safe-area-context';
import CustomIcon from '../Icons/Fontello';
const MAX_SHEET_RATIO = 0.9;
const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * MAX_SHEET_RATIO);

class DynamicActionSheet extends PureComponent {
    constructor(props) {
        super(props);
        this.actionSheetRef = null;
        this.state = {
            contentH: 0
        }
    }

    show = () => {
        if (this.actionSheetRef) {
            this.actionSheetRef.show();
        }
    };

    hide = () => {
        if (this.actionSheetRef) {
            this.actionSheetRef.hide();
        }
    };
    isOpen = () => {
        return this.actionSheetRef ? this.actionSheetRef.isOpen() : false;
    };


    onContentLayout = (e) => {
        const h = Math.round(e.nativeEvent.layout.height || 0);
        if (h !== this.state.contentH) {
            this.setState({contentH: h});
        }
    };
    renderActionItem = (item, index) => {
        const {
            onPress,
            title,
            iconName,
            style,
            textStyle,
            iconStyle,
            iconSize = 24,
            iconColor = '#333',
            disabled = false,
            showSelectedIcon = false,
            selectedValue
        } = item;

        const isSelected = selectedValue && selectedValue === item.value;

        const handlePress = () => {
            if (!disabled && typeof onPress === 'function') {
                onPress(item.value || item);
                this.close();
            }
        };

        return (
            <Pressable
                key={index}
                onPress={handlePress}
                disabled={disabled}
                style={({ pressed }) => [
                    styles.actionItem,
                    disabled && styles.disabledItem,
                    pressed && !disabled && styles.pressedItem,
                    style
                ]}
                android_ripple={{
                    color: 'rgba(0, 0, 0, 0.1)',
                    borderless: false
                }}
            >
                <View style={styles.actionItemContent}>
                    {iconName && (
                        <View style={[styles.iconContainer, iconStyle]}>
                            <CustomIcon
                                name={iconName}
                                size={iconSize}
                                color={iconColor}
                            />
                        </View>
                    )}
                    <Text style={[
                        styles.actionText,
                        disabled && styles.disabledText,
                        textStyle
                    ]}>
                        {title}
                    </Text>
                    {showSelectedIcon && isSelected && (
                        <View style={styles.selectedIcon}>
                            <CustomIcon
                                name="check"
                                size={20}
                                color="#007AFF"
                            />
                        </View>
                    )}
                </View>
            </Pressable>
        );
    };

    renderContent = () => {
        const { items = [], contentContainerStyle } = this.props;

        if (items.length === 0) {
            return null;
        }

        return (
            <View onLayout={this.onContentLayout} style={[styles.contentContainer, contentContainerStyle]}>
                {items.map((item, index) => this.renderActionItem(item, index))}
            </View>
        );
    };

    render() {
        const {
            insets,
            useBottomSafeAreaPadding = false,
            zIndex = 9999,
            elevation = 999,
            containerStyle,
            statusBarTranslucent = false,
            drawUnderStatusBar = false,
            onClose,
            // items = [],
            contentHeight,
            // maxContentHeight = 400,
            contentContainerStyle,
            scrollViewProps,
            contentH,
            children,
            ...otherProps
        } = this.props;

        const sheetHeight = Math.min(contentH || 1, MAX_SHEET_HEIGHT);

        return (
            <ActionSheet
                useBottomSafeAreaPadding={useBottomSafeAreaPadding}
                zIndex={zIndex}
                elevation={elevation}
                containerStyle={[{
                    height: sheetHeight,
                    position: "relative"
                }, containerStyle]}
                statusBarTranslucent={statusBarTranslucent}
                drawUnderStatusBar={drawUnderStatusBar}
                safeAreaInsets={insets}
                ref={(actionSheet) => {
                    this.actionSheetRef = actionSheet;
                }}
                onClose={onClose}
                {...otherProps}>
                {contentH <= MAX_SHEET_HEIGHT ? (
                    this.renderContent()
                ) : (
                    <ScrollView
                        contentContainerStyle={{padding: 16, paddingBottom: 24}}
                    >
                        {this.renderContent()}
                    </ScrollView>
                )}
            </ActionSheet>
        );
    }
}

const styles = StyleSheet.create({
    contentContainer: {
        padding: 16,
        paddingBottom: 24,
    },
    actionItem: {
        width: '100%',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#E5E5E5',
    },
    actionItemContent: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    iconContainer: {
        marginLeft: 8,
        width: 24,
        alignItems: 'center',
    },
    actionText: {
        textAlign: 'right',
        fontSize: 16,
        color: '#333',
        flex: 1,
    },
    selectedIcon: {
        marginLeft: 8,
    },
    disabledItem: {
        opacity: 0.5,
    },
    disabledText: {
        color: '#999',
    },
    pressedItem: {
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
});

export default withSafeAreaInsets(DynamicActionSheet);