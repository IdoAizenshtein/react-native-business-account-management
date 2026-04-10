import {Dimensions, Image, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {PureComponent} from "react";
import {Zoomable} from "@likashefqet/react-native-image-zoom";
import CustomIcon from "../Icons/Fontello";
import {colors} from "../../styles/vars";
import styles from "./ImgPreviewModalStyles";
import Loader from "../Loader/Loader";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Modal from '../../components/Modal/AppModal';

const {width: W, height: H} = Dimensions.get("window");

const tx = (W - H) / 2;
const ty = (H - W) / 2;


const __inlineStyles = StyleSheet.create({
    smnthc: {
        flex: 1,
        backgroundColor: '#ffffff',
        position: "relative",
    },
    sc62x7i: {width: W, height: H},
    s1ox2f30: {width: H, height: W}
});

export default class ImgPreviewModal extends PureComponent {
    state = {isReady: false, width: window.width, height: window.height};
    headerHeight = 0;

    handleRequestClose = () => null;

    componentDidMount() {
        const {image} = this.props;
        if (!image) {
            return;
        }
        this.setState({
            isReady: true,
        });
    }

    render() {
        const {isOpen, image, onClose} = this.props;
        const {isReady} = this.state;

        if (!image) {
            return null;
        }
        if (!isReady) {
            return <Loader overlay isDefault/>;
        }

        return (
            <Modal
                onRequestClose={this.handleRequestClose}
                hardwareAccelerated={true}
                animationType={'slide'}
                visible={isOpen}
                transparent
            >
                <GestureHandlerRootView style={__inlineStyles.smnthc}>
                    <TouchableOpacity
                        pointerEvents="box-none"
                        style={styles.closeBtn} onPress={onClose}
                        hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
                    >
                        <CustomIcon name="times" size={20} color={colors.blue19}/>
                    </TouchableOpacity>

                    <Zoomable
                        style={__inlineStyles.sc62x7i}
                        minScale={1}
                        maxScale={6}
                        doubleTapScale={3}
                        isPanEnabled
                        isPinchEnabled
                        isSingleTapEnabled
                        isDoubleTapEnabled
                    >
                        <View
                            style={{
                                width: H,
                                height: W,
                                transform: [
                                    {translateX: tx},
                                    {translateY: ty},
                                    {rotate: '90deg'},
                                ],
                                renderToHardwareTextureAndroid: true,
                            }}
                        >
                            <Image
                                source={{uri: image}}
                                style={__inlineStyles.s1ox2f30}
                                resizeMode="contain"
                            />
                        </View>
                    </Zoomable>
                </GestureHandlerRootView>
            </Modal>
        );
    }
}
