import {ActivityIndicator, Animated, Easing, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {Fragment} from 'react'
import {withTranslation} from 'react-i18next'
import {combineStyles as cs, getFormattedValueArray, sp} from '../../../utils/func'
import commonStyles from '../../../styles/styles'
import styles, {DATA_ROW_HEIGHT} from '../CyclicTransStyles'
import {colors, fonts} from '../../../styles/vars'
import RowSecondLevel from './RowSecondLevel'
import AnimatedControlledRow from '../../../components/DataRow/AnimatedControlledRow'
import {connect} from 'react-redux'

class RowWrapper extends AnimatedControlledRow {
    static defaultProps = {onUpdateBankTrans: () => null}

    constructor(props) {
        super(props)
        this.initialHeight = DATA_ROW_HEIGHT
        this.maxHeight = this.initialHeight
        this.state = this.initialState
    }

    get initialState() {
        return {
            ...super.initialState,
            isOpen: this.props.isOpen,
        }
    }

    // שיפור - אופטימיזציה של getExpandedData
    getExpandedData() {
        const {inProgress} = this.state
        if (inProgress) {
            return
        }
        this.setState({inProgress: true})

        // שיפור - הסרת timeout לחלוטין
        this.setState({inProgress: false})
    }

    cbIsClose() {

    }

    handleUpdateBankTrans = (newBankTrans) => {
        const {expandedData} = this.state
        const {onUpdateBankTrans} = this.props
        const oldIndex = expandedData.findIndex(t => t.bankTransId === newBankTrans.bankTransId)
        if (oldIndex < 0) {
            return
        }
        const newData = [...expandedData]
        newData[oldIndex] = {...newData[oldIndex], ...newBankTrans}

        onUpdateBankTrans(newBankTrans)
        this.setState({expandedData: newData, currentEditBankTrans: {...newBankTrans}})
    }

    handleSelectCategory = (category) => {
        const {currentEditBankTrans} = this.state
        if (!currentEditBankTrans || currentEditBankTrans.transTypeId === category.transTypeId) {
            return
        }

        const newBankTrans = {
            ...currentEditBankTrans,
            iconType: category.iconType,
            transTypeId: category.transTypeId,
            transTypeName: category.transTypeName,
        }

        this.setState({currentEditBankTrans: {...newBankTrans}})
        return this.handleUpdateBankTrans(newBankTrans)
    }

    handleCloseCategoriesModal = () => {
        this.setState({categoriesModalIsOpen: false, currentEditBankTrans: null})
    }

    handleOpenCategoriesModal = (bankTransId) => () => {
        this.setState({categoriesModalIsOpen: true, currentEditBankTrans: bankTransId})
    }

    // שיפור - אופטימיזציה של componentDidMount
    componentDidMount() {
        // שיפור - הפחתת timeout משמעותית
        if (this.props.isParentOpened && this.props.transIdOpened && this.props.transIdOpened === this.props.item.transId) {
            this.setState({
                closeChild: false,
            })
            // שיפור - הסרת setTimeout מיותרים
            this.handleToggle()
            if (this.props.isTransIdRemove) {
                this.props.deleteParamNav()
            } else {
                this.props.deleteParamNav()
            }
        }
    }

    // שיפור - אופטימיזציה של componentDidUpdate
    componentDidUpdate(prevProps) {
        const {isOpen} = this.state
        if (this.props.isParentOpened === false && prevProps.isParentOpened && isOpen) {
            this.setState({
                closeChild: true,
            })
            // שיפור - הסרת setTimeout
            this.handleToggle()
        } else {
            this.setState({
                closeChild: false,
            })
        }
    }

    // שיפור - אופטימיזציה של אנימציות
    fixRowHeightChild = (heightVal) => {
        const {height} = this.state
        const initialValue = height.__getValue()

        height.setValue(initialValue)
        Animated.timing(height, {
            toValue: heightVal,
            duration: 100, // הופחת מ-150
            easing: Easing.out(Easing.quad),
            useNativeDriver: false,
        }).start()
    }

    // שיפור - אופטימיזציה של setMaxHeightAll
    setMaxHeightAll = (e) => {
        this.setMaxHeight(e)
        const {isOpen} = this.state
        if (isOpen) {
            // שיפור - הסרת setTimeout
            this.fixRowHeightChild(this.maxHeight + 55)
        }
    }

    render() {
        const {
            isRtl,
            item,
            accounts,
            t,
            account,
            onRefresh,
            companyId,
            loaded,
            handleRemoveRowModalCb,
            approveRecommendationCb,
            updateTransactionCb,
            transIdOpened,
            isTransIdRemove,
            deleteParamNav,
            showAlert,
        } = this.props
        const {height, isOpen, inProgress} = this.state
        const wrapperStyles = cs(isOpen, styles.dataRow, styles.titleRowActive)
        const withinRowStyles = cs(isRtl, commonStyles.row, commonStyles.rowReverse)

        const total = getFormattedValueArray(item.sum)
        const numberStyle = cs((item.sum < 0), [styles.dataValue, {color: colors.green4}], {color: colors.red2})

        return (
            <Fragment>
                <Animated.View style={[styles.dataRowAnimatedWrapper, {height}]}>
                    <View style={wrapperStyles} onLayout={this.setMinHeight}>
                        <TouchableOpacity onPress={this.handleToggle}>
                            <View style={[withinRowStyles, {
                                alignSelf: 'center',
                                alignItems: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                            }]}>
                                <View style={__inlineStyles.sstwu42}>
                                    <Text numberOfLines={1} ellipsizeMode="tail" style={[{
                                        textAlign: 'right',
                                        fontSize: sp(18),
                                    }, cs(isOpen, {
                                        fontFamily: fonts.semiBold,
                                        color: colors.blue5,
                                    }, {
                                        fontFamily: fonts.bold,
                                        color: colors.white,
                                    })]}>
                                        {item.title === 'RECOMMENDATION' ? ('תנועות מומלצות להוספה') :
                                            item.title === 'deleted' ?
                                                'תנועות שנמחקו'
                                                : (this.props.searchkey && this.props.searchkey.length > 0 && this.props.searchkey.find((it) => it.paymentDescription === item.title) ? this.props.searchkey.find((it) => it.paymentDescription === item.title).name : '')}
                                    </Text>
                                </View>

                                {(item.title !== 'RECOMMENDATION') && (<View style={__inlineStyles.sstwr5a}>
                                    <Text
                                        style={__inlineStyles.s1m7o2f0}
                                        numberOfLines={1}
                                        ellipsizeMode="tail">
                                        <Text style={[numberStyle, {fontSize: sp(18)}, cs(isOpen, {
                                            fontFamily: fonts.semiBold,
                                            color: colors.blue5,
                                        }, {
                                            fontFamily: fonts.bold,
                                            color: colors.white,
                                        })]}>{total[0]}</Text>
                                        <Text style={[styles.fractionalPart, {fontSize: sp(18)}, cs(isOpen, {
                                            color: colors.blue5,
                                        }, {
                                            color: colors.white,
                                        })]}>.{total[1]}</Text>
                                    </Text>
                                </View>)}
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View onLayout={this.setMaxHeightAll}>
                        {inProgress
                            ? <ActivityIndicator color="#999999" style={__inlineStyles.s1hn86g}/>
                            : <RowSecondLevel
                                showAlert={showAlert}
                                deleteParamNav={deleteParamNav}
                                isTransIdRemove={isTransIdRemove}
                                transIdOpened={transIdOpened}
                                isParentOpened={isOpen}
                                updateTransactionCb={updateTransactionCb}
                                approveRecommendationCb={approveRecommendationCb}
                                handleRemoveRowModalCb={handleRemoveRowModalCb}
                                loaded={loaded}
                                isRtl={isRtl}
                                data={item.data}
                                isDeleted={(item.title === 'deleted')}
                                isRecommendation={(item.title === 'RECOMMENDATION')}
                                t={t}
                                account={account}
                                onRefresh={onRefresh}
                                companyId={companyId}
                                accounts={accounts}
                            />}
                    </View>
                </Animated.View>
            </Fragment>
        )
    }
}


const __inlineStyles = StyleSheet.create({
    sstwu42: {flex: 70,},
    sstwr5a: {flex: 30,},
    s1m7o2f0: {flex: 1,},
    s1hn86g: {padding: 10}
});

export default connect(state => ({
    searchkey: state.searchkey,
}))(withTranslation()(RowWrapper));
