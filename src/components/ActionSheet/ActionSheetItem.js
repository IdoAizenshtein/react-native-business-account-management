// Updated for React Native 0.80.2 and Lodash 4.17.21

import React, { Component } from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import _ from 'lodash';

const DEFAULT_SELECTED_ICON = require('./img/checkmark.png');

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    flexDirection: 'row',
    paddingTop: 20,
    paddingBottom: 20,
    paddingLeft: 40,
    paddingRight: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: {
    fontSize: 18,
    color: 'black',
  },
  itemIcon: {
    width: 25,
    height: 25,
    marginRight: 10,
  },
  selectedIcon: {
    width: 18,
    height: 18,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// Props documentation
  // text: any
// value?: any
// index?: number
// icon?: any
// selectedIcon?: any
// selected?: boolean
// showSelectedIcon?: boolean
// onPress?: () => void
// style?: any
// textStyle?: any

const defaultProps = {
  value: null,
  icon: null,
  index: null,
  selectedIcon: DEFAULT_SELECTED_ICON,
  selected: false,
  showSelectedIcon: true,
  onPress: () => {},
  style: null,
  textStyle: null,
};

class ActionSheetItem extends Component {
  static defaultProps = defaultProps;

  render() {
    const {
      text,
      value,
      index,
      onPress,
      style,
      icon,
      selectedIcon,
      selected,
      showSelectedIcon,
      textStyle,
    } = this.props;

    let iconOnSelected;
    let itemIcon;

    if (selected && showSelectedIcon) {
      if (_.includes(['number', 'string'], typeof selectedIcon)) {
        iconOnSelected = <Image source={selectedIcon} style={styles.selectedIcon} />;
      } else {
        iconOnSelected = selectedIcon;
      }
    }

    if (_.includes(['number', 'string'], typeof icon)) {
      itemIcon = <Image source={icon} style={styles.itemIcon} />;
    } else {
      itemIcon = icon;
    }

    return (
      <Pressable
        onPress={() => {
          onPress(value, index);
        }}
        style={({ pressed }) => [
          styles.container,
          style,
          pressed && { opacity: 0.7 }
        ]}
      >
        <View style={styles.itemContent}>
          {itemIcon}
          <Text style={[styles.text, textStyle]}>
            {text}
          </Text>
        </View>
        <View style={styles.itemContent}>
          {iconOnSelected}
        </View>
      </Pressable>
    );
  }
}

export default ActionSheetItem;
