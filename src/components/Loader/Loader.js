import React, {PureComponent} from 'react'
import {ActivityIndicator, Image, Platform, View} from 'react-native'
import loaderStyles from './LoaderStyles'
import styles from '../../styles/styles'
import FastImage from '@d11/react-native-fast-image'

export default class Loader extends PureComponent {
    static defaultProps = {size: 'large'};

    render() {
        const {isDefault, overlay, size, color, containerStyle} = this.props
        const style = overlay ? loaderStyles.overlay : styles.container
        const ImageComponent = Platform.OS === 'android' ? FastImage : Image;

        return (
            <View style={[style, containerStyle]}>
                {isDefault ? (
                    <ActivityIndicator
                        style={loaderStyles.centerLoader}
                        size={size}
                        color={color}
                    />
                ) : (
                    <View style={loaderStyles.customLoaderWrapper}>
                        <ImageComponent
                            style={loaderStyles.biziboxAnimation}
                            resizeMode={FastImage.resizeMode.contain}
                            source={require('../../../assets/animations/bizibox-loader.gif')}
                        />
                    </View>
                )}
            </View>
        )
    }
}
