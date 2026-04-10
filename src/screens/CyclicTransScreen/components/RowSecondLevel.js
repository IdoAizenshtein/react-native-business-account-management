/* eslint-disable no-unused-vars */
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import styles from '../CyclicTransStyles'
import RowThirdLevel from './RowThirdLevel'
import {Icon} from '@rneui/base'
import CustomIcon from '../../../components/Icons/Fontello'
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable'
import {colors, fonts} from '../../../styles/vars'
import {sp} from '../../../utils/func'

class RowSecondLevel extends PureComponent {
    static defaultProps = {
        onEditCategory: () => () => null,
        onUpdateBankTrans: () => null,
    }

    // שיפור - keyExtractor עבור FlatList
    _keyExtractor = (item, index) => `${item.transId || item.bankTransId || index}`

    // שיפור - renderItem עבור FlatList
    _renderItem = ({item, index}) => {
        const {
            isRtl,
            accounts,
            t,
            account,
            onRefresh,
            companyId,
            loaded,
            isRecommendation,
            handleRemoveRowModalCb,
            approveRecommendationCb,
            updateTransactionCb,
            isParentOpened,
            transIdOpened,
            isTransIdRemove,
            deleteParamNav,
            showAlert,
            isDeleted,
        } = this.props

        // אם לא צריך swipe, נחזיר את הקומפוננטה הפשוטה
        if (!isRecommendation && !isDeleted) {
            return (
                <View style={__inlineStyles.scvfiw0}>
                    <RowThirdLevel
                        showAlert={showAlert}
                        deleteParamNav={deleteParamNav}
                        isTransIdRemove={isTransIdRemove}
                        transIdOpened={transIdOpened}
                        isParentOpened={isParentOpened}
                        updateTransactionCb={updateTransactionCb}
                        handleRemoveRowModalCb={handleRemoveRowModalCb}
                        isRecommendation={isRecommendation}
                        isDeleted={isDeleted}
                        loaded={loaded}
                        t={t}
                        account={account}
                        onRefresh={onRefresh}
                        isRtl={isRtl}
                        item={item}
                        accounts={accounts}
                        companyId={companyId}
                    />
                    <View style={[styles.dataRowSeparator, {flex: 0}]}/>
                </View>
            )
        }

        // עם Swipeable
        return (
            <View style={__inlineStyles.scvfiw0}>
                <Swipeable
                    ref={ref => (this[`swipeRef_${index}`] = ref)}
                    friction={2}
                    overshootFriction={8}
                    overshootLeft={false}
                    overshootRight={false}
                    leftThreshold={30}
                    rightThreshold={30}
                    renderLeftActions={(progress, dragX) => {
                        if (!isRecommendation || !isDeleted) return null
                        if (!isRtl) {
                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        if (typeof this.props.approveRecommendationCb === 'function') this.props.approveRecommendationCb(item);
                                        const ref = this[`swipeRef_${index}`];
                                        if (ref && ref.close) ref.close();
                                    }}
                                    style={__inlineStyles.s1lejt5l}>
                                    <Icon size={20} color="#fff" name="add"/>
                                    <Text style={{
                                        color: '#fff',
                                        fontSize: sp(14),
                                        fontFamily: fonts.regular
                                    }}>הוספה</Text>
                                </TouchableOpacity>
                            )
                        }
                        return (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    if (typeof this.props.handleRemoveRowModalCb === 'function') this.props.handleRemoveRowModalCb(isRecommendation, item, true);
                                    const ref = this[`swipeRef_${index}`];
                                    if (ref && ref.close) ref.close();
                                }}
                                style={__inlineStyles.stuius1}>
                                <CustomIcon name="trash" size={20} color={colors.white}/>
                                <Text style={{
                                    color: '#fff',
                                    fontSize: sp(14),
                                    fontFamily: fonts.regular
                                }}>הסרה</Text>
                            </TouchableOpacity>
                        )
                    }}
                    renderRightActions={(progress, dragX) => {
                        if (!isRecommendation || !isDeleted) return null
                        if (isRtl) {
                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        if (typeof this.props.approveRecommendationCb === 'function') this.props.approveRecommendationCb(item);
                                        const ref = this[`swipeRef_${index}`];
                                        if (ref && ref.close) ref.close();
                                    }}
                                    style={__inlineStyles.s1lejt5l}>
                                    <Icon size={20} color="#fff" name="add"/>
                                    <Text style={{
                                        color: '#fff',
                                        fontSize: sp(14),
                                        fontFamily: fonts.regular
                                    }}>הוספה</Text>
                                </TouchableOpacity>
                            )
                        }
                        return (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    if (typeof this.props.handleRemoveRowModalCb === 'function') this.props.handleRemoveRowModalCb(isRecommendation, item, true);
                                    const ref = this[`swipeRef_${index}`];
                                    if (ref && ref.close) ref.close();
                                }}
                                style={__inlineStyles.stuius1}>
                                <CustomIcon name="trash" size={20} color={colors.white}/>
                                <Text style={{
                                    color: '#fff',
                                    fontSize: sp(14),
                                    fontFamily: fonts.regular
                                }}>הסרה</Text>
                            </TouchableOpacity>
                        )
                    }}
                >
                    <RowThirdLevel
                        showAlert={showAlert}
                        deleteParamNav={deleteParamNav}
                        isTransIdRemove={isTransIdRemove}
                        transIdOpened={transIdOpened}
                        isParentOpened={isParentOpened}
                        updateTransactionCb={updateTransactionCb}
                        handleRemoveRowModalCb={handleRemoveRowModalCb}
                        isRecommendation={isRecommendation}
                        isDeleted={isDeleted}
                        loaded={loaded}
                        t={t}
                        account={account}
                        onRefresh={onRefresh}
                        isRtl={isRtl}
                        item={item}
                        accounts={accounts}
                        companyId={companyId}
                    />
                </Swipeable>
                <View style={[styles.dataRowSeparator, {flex: 0}]}/>
            </View>
        )
    }

    render() {
        const {
            data,
            isRecommendation,
            isDeleted,
        } = this.props

        return (
            <FlatList
                data={data}
                keyExtractor={this._keyExtractor}
                renderItem={this._renderItem}
                initialNumToRender={10}
                maxToRenderPerBatch={8}
                updateCellsBatchingPeriod={40}
                windowSize={8}
                removeClippedSubviews
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
            />
        )
    }
}


const __inlineStyles = StyleSheet.create({
    scvfiw0: {backgroundColor: 'white'},
    sksix7o: {
        flex: 1,
        backgroundColor: '#45b7ec',
        justifyContent: 'center',
        alignItems: 'center'
    },
    s1ve2pp8: {
        flex: 1,
        backgroundColor: '#db3232',
        justifyContent: 'center',
        alignItems: 'center'
    },
    s1obn9fo: {flex: 1, flexDirection: 'row'},
    s1lejt5l: {
        width: 75,
        backgroundColor: '#45b7ec',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%'
    },
    stuius1: {
        width: 75,
        backgroundColor: '#db3232',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%'
    }
});

export default withTranslation()(RowSecondLevel);
