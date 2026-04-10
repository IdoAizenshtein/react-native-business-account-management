import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {colors, fonts} from '../../../styles/vars'
import styles from '../CyclicTransStyles'
import CustomIcon from '../../../components/Icons/Fontello'
import {combineStyles as cs, sp} from '../../../utils/func'
import commonStyles from '../../../styles/styles'
import { SafeAreaView } from 'react-native-safe-area-context';
import Modal from '../../../components/Modal/AppModal';

class RemoveRowModal extends PureComponent {
    removeItem = () => {
        const {removeItem, item, isRecommendation} = this.props
        removeItem(item, isRecommendation)
    };
    setModalVisible = (...params) => () => {
        const {setModalVisible} = this.props
        setModalVisible(params[0], params[1], params[2])
    };

    render() {
        const {item, isRtl, isRecommendation} = this.props
        const rowStyle = isRtl ? 'row-reverse' : 'row'
        return (
            <Modal
                animationType="slide"
                transparent={false}
                visible
                onRequestClose={() => {
                    // //console.log('Modal has been closed.')
                }}>

                <SafeAreaView style={__inlineStyles.s1kuhuvi}>
                    <View style={__inlineStyles.s8p1t9a}>
                        <View style={__inlineStyles.s166gv44}>
                            <View style={cs(
                                isRtl,
                                [styles.container, {
                                    flex: 1,
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }],
                                commonStyles.rowReverse,
                            )}>
                                <View>
                                    <TouchableOpacity onPress={this.setModalVisible(null, null, false)}>
                                        <Text style={{
                                            fontSize: sp(16),
                                            color: '#ffffff',
                                            fontFamily: fonts.semiBold,
                                        }}>ביטול</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={__inlineStyles.s11t6rey}>
                                    <Text style={{fontSize: sp(20), color: '#ffffff', fontFamily: fonts.semiBold}}>
                                        {(isRecommendation) ? 'הסרת' : 'מחיקת'} {'תנועה קבועה'}
                                    </Text>
                                </View>
                                <View>
                                    <TouchableOpacity
                                        onPress={this.removeItem}>
                                        <Text style={{
                                            fontSize: sp(16),
                                            color: '#ffffff',
                                            fontFamily: fonts.semiBold,
                                        }}>{(isRecommendation) ? 'הסרה' : 'מחיקה'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <View style={__inlineStyles.s2udt93}/>

                        {isRecommendation && (
                            <View style={__inlineStyles.s1ecnppc}>
                                <Text style={{
                                    textAlign: 'center',
                                    fontSize: sp(18),
                                    color: colors.blue7,
                                    lineHeight: 28,
                                    fontFamily: fonts.regular,
                                }}>
                                    {'האם ברצונכם להסיר את התנועה המומלצת'}{'\n'}{item.transName}{' ?'}
                                </Text>
                            </View>
                        )}
                        {!isRecommendation && (
                            <View style={__inlineStyles.s1w2la02}>
                                <View style={__inlineStyles.s1fwaxdb}>
                                    <CustomIcon
                                        name="exclamation-triangle"
                                        size={20}
                                        color={colors.red2}
                                    />
                                </View>
                                <View style={[__inlineStyles.s1j2lst1, {flexDirection: rowStyle,}]}>
                                    <Text style={{
                                        textAlign: 'right',
                                        fontSize: sp(18),
                                        color: colors.blue7,
                                        lineHeight: 28,
                                        fontFamily: fonts.semiBold,
                                    }}>
                                        {'שימו לב: '}
                                    </Text>
                                    <Text style={{
                                        textAlign: 'right',
                                        fontSize: sp(18),
                                        color: colors.blue7,
                                        lineHeight: 28,
                                        fontFamily: fonts.regular,
                                    }}>
                                        {`התנועה ${item.transName} תימחק `}{'\n'}{'יחד עם כל המופעים העתידיים שלה'}
                                    </Text>
                                </View>
                            </View>
                        )}
                    </View>
                </SafeAreaView>
            </Modal>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    s1kuhuvi: {
        flex: 1,
        marginTop: 0,
        paddingTop: 0,
        position: 'relative',
    },
    s8p1t9a: {
        flex: 1,
        alignItems: 'center',
    },
    s166gv44: {
        height: 68,
        backgroundColor: '#002059',
        width: '100%',
        paddingTop: 0,
        paddingLeft: 10,
        paddingRight: 10,
    },
    s11t6rey: {alignItems: 'center'},
    s2udt93: {
        width: '100%',
        backgroundColor: '#ffffff',
        marginTop: 38,
        marginBottom: 0,
        paddingLeft: 0,
        paddingRight: 10,
    },
    s1ecnppc: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        flex: 1,
    },
    s1w2la02: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        flex: 1,
    },
    s1fwaxdb: {
        justifyContent: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        marginBottom: 10,
    },
    s1j2lst1: {
        alignItems: 'flex-start',
        justifyContent: 'center',
        alignSelf: 'center',
        alignContent: 'center',
        flex: 1,
    }
});

export default withTranslation()(RemoveRowModal);
