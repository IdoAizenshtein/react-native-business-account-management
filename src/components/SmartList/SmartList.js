import React from 'react';
import { FlatList } from 'react-native';
import { FlashList } from "@shopify/flash-list";
const Base = FlashList ?? FlatList;

const DEFAULTS = {
  initialNumToRender: 12,
  maxToRenderPerBatch: 12,
  windowSize: 7,
  removeClippedSubviews: true,
  updateCellsBatchingPeriod: 16,
};

export default function SmartList(props) {
  if (FlashList) {
    const estimated = props.estimatedItemSize ?? 72;
    return <Base estimatedItemSize={estimated} {...props} />;
  }
  const { estimatedItemSize, ...rest } = props;
  return <Base {...DEFAULTS} {...rest} />;
}
