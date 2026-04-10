 
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import {colors, fonts} from '../../../styles/vars'
import styles from '../CyclicTransStyles'
import {combineStyles as cs, sp} from '../../../utils/func'
import commonStyles from '../../../styles/styles'
import {SafeAreaView} from 'react-native-safe-area-context';
import Modal from '../../../components/Modal/AppModal';

class RestoreRowModal extends PureComponent {
    removeItem = () => {
        const {removeItem, item} = this.props
        removeItem(item)
    };
    setModalVisible = (...params) => () => {
        const {setModalVisible} = this.props
        setModalVisible(params[0], params[1], params[2])
    };

    render() {
        const {item, isRtl} = this.props
        // const rowStyle = isRtl ? 'row-reverse' : 'row'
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
                                        {'שחזור תנועה קבועה'}
                                    </Text>
                                </View>
                                <View>
                                    <TouchableOpacity
                                        onPress={this.removeItem}>
                                        <Text style={{
                                            fontSize: sp(16),
                                            color: '#ffffff',
                                            fontFamily: fonts.semiBold,
                                        }}>שחזור</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <View style={__inlineStyles.s2udt93}/>

                        <View style={__inlineStyles.s1ecnppc}>
                            <Text style={{
                                textAlign: 'center',
                                fontSize: sp(18),
                                color: colors.blue7,
                                lineHeight: 28,
                                fontFamily: fonts.regular,
                            }}>
                                {'האם ברצונך לשחזר את התנועה הקבועה'}{'\n'}{item.transName}{' ?'}
                            </Text>
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  s1kuhuvi: { flex: 1,
                    marginTop: 0,
                    paddingTop: 0,
                    position: 'relative', },
  s8p1t9a: { flex: 1,
                        alignItems: 'center', },
  s166gv44: { height: 68,
                            backgroundColor: '#002059',
                            width: '100%',
                            paddingTop: 0,
                            paddingLeft: 10,
                            paddingRight: 10, },
  s11t6rey: { alignItems: 'center' },
  s2udt93: { width: '100%',
                            backgroundColor: '#ffffff',
                            marginTop: 38,
                            marginBottom: 0,
                            paddingLeft: 0,
                            paddingRight: 10, },
  s1ecnppc: { flexDirection: 'row',
                            alignItems: 'flex-start',
                            justifyContent: 'center',
                            alignSelf: 'center',
                            alignContent: 'center',
                            flex: 1, }
});

export default withTranslation()(RestoreRowModal);
