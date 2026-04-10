import { Dimensions, Image, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import React, {Fragment, PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import Carousel, {Pagination} from 'react-native-snap-carousel'
// import TextIcon from '../../../components/Icons/TextIcon'
import {combineStyles as cs, getFormattedValueArray, getTransCategoryIcon, sp} from '../../../utils/func'
import {colors, fonts} from '../../../styles/vars'
// import commonStyles from '../../../styles/styles'
import Loader from '../../../components/Loader/Loader'
import AccountIcon from '../../../components/AccountIcon/AccountIcon'
import ImgPreviewModal from '../../../components/ImgPreviewModal/ImgPreviewModal'
import styles from '../BankAccountsStyles'
import {IS_IOS} from '../../../constants/common'
import CustomIcon from '../../../components/Icons/Fontello'
import {Icon} from '@rneui/base'

const winWidth = Dimensions.get('window').width

class CheckTransSlider extends PureComponent {
    state = {
        width: 100,
        activeSlide: 0,
        imgForPreview: null,
    }

    handleSnapToItem = (index) => this.setState({activeSlide: index})

    handleShowImgPreview = (uri) => () => this.setState({imgForPreview: uri})

    handleCloseImgPreview = () => this.setState({imgForPreview: null})

    renderItem = ({item, index}) => {
        const {bankTrans, details} = this.props
        const data = details || []
        const isShadowCard = (bankTrans.pictureLink || (!bankTrans.pictureLink && data.length > 1))
        return (
            <View
                style={[isShadowCard ? styles.sliderItemGradient : styles.sliderItemGradientNotCard, {paddingVertical: bankTrans.pictureLink ? 2 : 10}]}
            >
                {item
                    ? (bankTrans.pictureLink ? this.blockWithImg(item, index) : this.simpleBlock(item, index))
                    : (<Text>Not found</Text>)}
            </View>
        )
    }

    simpleBlock = (item, index) => {
        const {bankTrans, categories, enabledEditCategory, handleOpenCategoriesModal, details} = this.props
        const total = getFormattedValueArray(item.transfertotal)
        const numberStyle = bankTrans ? cs(bankTrans.hova, [{
            fontFamily: fonts.semiBold,
        }, {color: colors.green4}], {color: colors.red2}) : {}
        const data = details || []
        const isEnabled = enabledEditCategory && item.biziboxMutavId !== null

        if (data.length > 1) {
            return (
                <Fragment>
                    <View style={__inlineStyles.s1xvir37}>
                        <Text style={styles.panelTitle}>{item.namepayertransfer}</Text>
                        <Text style={styles.panelSubtitle}>
                            <Text style={numberStyle}>{total[0]}</Text>
                            <Text style={[{
                                color: colors.gray7,
                                fontFamily: fonts.light,
                            }]}>.{total[1]}</Text>
                        </Text>
                        <View style={__inlineStyles.se1fixz}/>
                    </View>

                    <View style={__inlineStyles.sj338in}>
                        <View style={__inlineStyles.s1aunfbh}>
                            <View style={__inlineStyles.s1wvawpk}>
                                <AccountIcon account={{bankId: item.banktransfernumber}}/>
                            </View>
                            <View>
                                <Text style={{
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.regular,
                                    textAlign: 'center',
                                }}>{item.accounttransfernumber}</Text>
                                <Text style={{
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.regular,
                                    textAlign: 'center',
                                }}>{'ח-ן'}</Text>
                            </View>
                        </View>
                        <View style={__inlineStyles.s15kjfec}>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(16),
                                fontFamily: fonts.regular,
                                textAlign: 'center',
                            }}>{item.branchtransfernumber}</Text>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(16),
                                fontFamily: fonts.regular,
                                textAlign: 'center',
                            }}>{'סניף'}</Text>
                        </View>

                        {bankTrans.linkId && bankTrans.linkId !== '00000000-0000-0000-0000-000000000000' && (
                            <TouchableOpacity
                                activeOpacity={(isEnabled) ? 0.2 : 1}
                                style={__inlineStyles.s1ibxfvm}
                                onPress={isEnabled ? handleOpenCategoriesModal(item, index, bankTrans) : null}>

                                <View>
                                    <View style={__inlineStyles.s1w9jax6}>
                                        {categories.find((cat) => cat.transTypeId === item.transTypeId) && (
                                            <CustomIcon
                                                name={getTransCategoryIcon(categories.find((cat) => cat.transTypeId === item.transTypeId).iconType)}
                                                size={18}
                                                color={colors.blue7}
                                            />
                                        )}
                                    </View>
                                    <Text style={{
                                        color: '#022258',
                                        fontSize: sp(16),
                                        fontFamily: fonts.regular,
                                        textAlign: 'center',
                                    }}>{categories.find((cat) => cat.transTypeId === item.transTypeId) ? categories.find((cat) => cat.transTypeId === item.transTypeId).transTypeName : ''}</Text>

                                </View>

                                {isEnabled && (
                                    <Icon name="chevron-left" size={24} color={colors.blue32}
                                          style={__inlineStyles.sel5u4x}/>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>

                    {item.detailstransfer && (
                        <View style={__inlineStyles.s13vq1ro}>
                            <View style={__inlineStyles.s1t3x81j}>
                                <Image style={__inlineStyles.sj2wrcv}
                                       source={require('../../../../assets/commentDescIcon.png')}/>
                            </View>
                            <View>
                                <Text style={{
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.regular,
                                    textAlign: 'right',
                                }}>{item.detailstransfer}</Text>
                            </View>
                        </View>
                    )}

                </Fragment>
            )
        } else {
            return (
                <Fragment>

                    <View style={__inlineStyles.s1abh5gv}>
                        <Text style={{
                            color: '#022258',
                            fontSize: sp(18),
                            fontFamily: fonts.semiBold,
                            textAlign: 'center',
                        }}>
                            {'פרטי העברה'}
                        </Text>
                    </View>

                    <View style={__inlineStyles.s1halj0w}>
                        <View style={__inlineStyles.s1mkhdak}>
                            <Image style={__inlineStyles.s4seh4}
                                   source={require('../../../../assets/account-circle.png')}/>
                        </View>

                        <Text style={{
                            paddingRight: 6,
                            color: '#022258',
                            fontSize: sp(16),
                            fontFamily: fonts.regular,
                            textAlign: 'right',
                        }}>
                            {item.namepayertransfer}
                        </Text>
                    </View>

                    <View style={__inlineStyles.se1fixz}/>

                    {item.accounttransfernumber && (
                        <Fragment>
                            <View style={__inlineStyles.s1halj0w}>
                                <AccountIcon account={{bankId: item.banktransfernumber}}/>
                                <Text style={{
                                    paddingRight: 6,
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.regular,
                                    textAlign: 'right',
                                }}>
                                    {item.accounttransfernumber}
                                </Text>
                            </View>

                            <View style={__inlineStyles.se1fixz}/>
                        </Fragment>
                    )}

                    {item.branchtransfernumber && (
                        <Fragment>
                            <View style={__inlineStyles.s1halj0w}>
                                <View style={__inlineStyles.s1w9jax6}>
                                    <CustomIcon name="bank-fees" size={20} color={'#022258'}/>
                                </View>

                                <Text style={{
                                    paddingRight: 6,
                                    color: '#022258',
                                    fontSize: sp(16),
                                    fontFamily: fonts.regular,
                                    textAlign: 'right',
                                }}>
                                    {item.branchtransfernumber}
                                </Text>
                            </View>

                            <View style={__inlineStyles.se1fixz}/>
                        </Fragment>
                    )}

                    {bankTrans.linkId && bankTrans.linkId !== '00000000-0000-0000-0000-000000000000' && (
                        <Fragment>
                            <TouchableOpacity
                                activeOpacity={(isEnabled) ? 0.2 : 1}
                                style={__inlineStyles.s1ibxfvm}
                                onPress={isEnabled ? handleOpenCategoriesModal(item, index, bankTrans) : null}>

                                <View>
                                    <View style={__inlineStyles.s1w9jax6}>
                                        {categories.find((cat) => cat.transTypeId === item.transTypeId) && (
                                            <CustomIcon
                                                name={getTransCategoryIcon(categories.find((cat) => cat.transTypeId === item.transTypeId).iconType)}
                                                size={18}
                                                color={colors.blue7}
                                            />
                                        )}
                                    </View>
                                    <Text style={{
                                        color: '#022258',
                                        fontSize: sp(16),
                                        fontFamily: fonts.regular,
                                        textAlign: 'center',
                                    }}>{categories.find((cat) => cat.transTypeId === item.transTypeId) ? categories.find((cat) => cat.transTypeId === item.transTypeId).transTypeName : ''}</Text>

                                </View>

                                {isEnabled && (
                                    <Icon name="chevron-left" size={24} color={colors.blue32}
                                          style={__inlineStyles.sel5u4x}/>
                                )}
                            </TouchableOpacity>
                            <View style={__inlineStyles.se1fixz}/>

                        </Fragment>
                    )}

                    {item.detailstransfer && (<View style={__inlineStyles.s1halj0w}>
                        <Image style={__inlineStyles.sj2wrcv}
                               source={require('../../../../assets/commentDescIcon.png')}/>
                        <Text style={{
                            paddingRight: 6,
                            color: '#022258',
                            fontSize: sp(16),
                            fontFamily: fonts.regular,
                            textAlign: 'right',
                        }}>
                            {item.detailstransfer}
                        </Text>
                    </View>)}
                    {item.detailstransfer && (<View style={__inlineStyles.se1fixz}/>)}
                </Fragment>
            )
        }
    }

    blockWithImg = (item, index) => {
        const {t, bankTrans, categories, handleOpenCategoriesModal, details} = this.props
        const data = details || []
        const total = getFormattedValueArray(item.chequeTotal)
        const numberStyle = cs((item.chequeTotal) > 0, [{
            fontFamily: fonts.semiBold,
        }, {color: colors.green4}], {color: colors.red2})
        const isEnabled = data.length > 1

        return (
            <Fragment>

                <View style={__inlineStyles.smzfpjj}>
                    <View style={__inlineStyles.sp1oovy}>
                        <View style={__inlineStyles.s1mkhdak}>
                            <Image style={__inlineStyles.s4seh4}
                                   source={require('../../../../assets/account-circle.png')}/>
                        </View>

                        <Text style={{
                            paddingRight: 6,
                            color: '#022258',
                            fontSize: sp(16),
                            fontFamily: fonts.regular,
                            textAlign: 'right',
                        }}>
                            {item.accountMutavName ? item.accountMutavName : ''}
                        </Text>
                    </View>

                    <View>
                        <Text style={{
                            fontSize: sp(20),
                        }}>
                            <Text style={numberStyle}>{total[0]}</Text>
                            <Text style={[numberStyle, {
                                fontFamily: fonts.light,
                            }]}>.{total[1]}</Text>
                        </Text>
                    </View>
                </View>
                <View style={__inlineStyles.s1vehies}>
                    {item.image ? (
                        <TouchableOpacity
                            style={__inlineStyles.sgn9zdf}
                            onPress={this.handleShowImgPreview(`data:image/jpg;base64,${item.image}`)}
                        >
                            <Image
                                style={[styles.sliderImg]}
                                resizeMode="stretch"
                                source={{uri: `data:image/jpg;base64,${item.image}`}}
                            />
                        </TouchableOpacity>
                    ) : <Text style={styles.noImageText}>{t('bankAccount:noScanFound')}</Text>}
                </View>

                <View style={__inlineStyles.swyj6dg}>
                    <View style={__inlineStyles.s1tfq6yp}>
                        <View style={__inlineStyles.s1wvawpk}>
                            <AccountIcon account={{bankId: item.chequeBankNumber}}/>
                        </View>
                        <View>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(16),
                                fontFamily: fonts.regular,
                                textAlign: 'center',
                            }}>{item.chequeAccountNumber}</Text>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(16),
                                fontFamily: fonts.regular,
                                textAlign: 'center',
                            }}>{'ח-ן'}</Text>
                        </View>
                    </View>
                    <View style={__inlineStyles.s18nceiw}>
                        <Text style={{
                            color: '#022258',
                            fontSize: sp(16),
                            fontFamily: fonts.regular,
                            textAlign: 'center',
                        }}>{item.chequeBranchNumber}</Text>
                        <Text style={{
                            color: '#022258',
                            fontSize: sp(16),
                            fontFamily: fonts.regular,
                            textAlign: 'center',
                        }}>{'סניף'}</Text>
                    </View>

                    <TouchableOpacity
                        activeOpacity={(isEnabled) ? 0.2 : 1}
                        style={__inlineStyles.s1jiyvza}
                        onPress={isEnabled ? handleOpenCategoriesModal(item, index, bankTrans, true) : null}>

                        <View>
                            <View style={__inlineStyles.s1w9jax6}>
                                {categories.find((cat) => cat.transTypeId === item.transTypeId) && (
                                    <CustomIcon
                                        name={getTransCategoryIcon(categories.find((cat) => cat.transTypeId === item.transTypeId).iconType)}
                                        size={18}
                                        color={colors.blue7}
                                    />
                                )}
                            </View>
                            <Text style={{
                                color: '#022258',
                                fontSize: sp(16),
                                fontFamily: fonts.regular,
                                textAlign: 'center',
                            }}>{categories.find((cat) => cat.transTypeId === item.transTypeId) ? categories.find((cat) => cat.transTypeId === item.transTypeId).transTypeName : ''}</Text>
                        </View>

                        {isEnabled && (
                            <Icon name="chevron-left" size={24} color={colors.blue32}
                                  style={__inlineStyles.sel5u4x}/>
                        )}
                    </TouchableOpacity>
                </View>
            </Fragment>
        )
    }

    render() {
        const {activeSlide, imgForPreview} = this.state
        const {details, inProgress, parentIsOpen, idxCategory, bankTrans} = this.props
        let data = details || []
        const dataSafe = Array.isArray(data) ? data.filter(Boolean) : [];
        const slideWidth = winWidth - 22
        const isShadowCard = (bankTrans.pictureLink || (!bankTrans.pictureLink && data.length > 1))
        return (
            <View>
                {inProgress ? (
                    <View
                        style={[isShadowCard ? styles.sliderItemGradient : styles.sliderItemGradientNotCard, {width: slideWidth}]}
                    >
                        <Loader
                            isDefault
                            containerStyle={{backgroundColor: 'transparent'}}
                            size="small"
                            color={'#022258'}
                        />
                    </View>
                ) : parentIsOpen && (
                    <Fragment>
                        {/*{data.length > 0 && (*/}
                        {/*    <Carousel*/}
                        {/*        firstItem={idxCategory}*/}
                        {/*        scrollEnabled={data.length > 1}*/}
                        {/*        inactiveSlideScale={1}*/}
                        {/*        inactiveSlideShift={0}*/}
                        {/*        inactiveSlideOpacity={IS_IOS ? 0.7 : 1}*/}
                        {/*        data={data}*/}
                        {/*        // containerCustomStyle={[{ left: 0 }]}*/}
                        {/*        renderItem={this.renderItem}*/}
                        {/*        onSnapToItem={this.handleSnapToItem}*/}
                        {/*        sliderWidth={winWidth}*/}
                        {/*        itemWidth={slideWidth}*/}
                        {/*    />*/}
                        {/*)}*/}

                        {dataSafe.length > 0 ? (
                            <Carousel
                                vertical={false}
                                sliderWidth={Math.round(winWidth)}
                                itemWidth={Math.round(slideWidth)}
                                onSnapToItem={this.handleSnapToItem}
                                data={dataSafe}
                                renderItem={(params) => {
                                    return (
                                        <View>
                                            {this.renderItem(params)}
                                        </View>
                                    );
                                }}
                                inactiveSlideScale={1}
                                inactiveSlideShift={0}
                                inactiveSlideOpacity={IS_IOS ? 0.7 : 1}
                                firstItem={idxCategory}
                                scrollEnabled={dataSafe.length > 1}
                                useScrollView
                                removeClippedSubviews={false}
                                loop={false}
                                enableMomentum
                                lockScrollWhileSnapping
                            />
                        ) : (
                            <View style={{alignItems: 'center', justifyContent: 'center', paddingVertical: 12}}>
                                <Text style={{
                                    fontSize: sp(16),
                                    color: colors.blue7,
                                    paddingTop: 15,
                                }}>{'לא נמצא פירוט עבור צ\'ק זה'}</Text>
                            </View>
                        )}

                        {data.length > 1 && (
                            <Pagination
                                dotsLength={data.length}
                                activeDotIndex={activeSlide}
                                containerStyle={styles.sliderPaginationContainer}
                                dotStyle={styles.sliderDot}
                                inactiveDotStyle={styles.sliderInactiveDot}
                                dotContainerStyle={styles.sliderDotContainer}
                                inactiveDotOpacity={1}
                                inactiveDotScale={1}
                            />
                        )}

                    </Fragment>
                )}

                {imgForPreview && (
                    <ImgPreviewModal
                        isOpen
                        image={imgForPreview}
                        onClose={this.handleCloseImgPreview}
                    />
                )}
            </View>
        )
    }
}



const __inlineStyles = StyleSheet.create({
  s1xvir37: { paddingHorizontal: 15, },
  se1fixz: { height: 1,
                        alignItems: 'center',
                        justifyContent: 'center',
                        alignSelf: 'center',
                        width: '100%',
                        backgroundColor: colors.gray30, },
  sj338in: { flexDirection: 'row-reverse',
                        alignItems: 'center',
                        alignContent: 'center',
                        justifyContent: 'space-between',
                        marginVertical: 8,
                        marginHorizontal: 30, },
  s1aunfbh: { flexDirection: 'row-reverse',
                            flex: 1,
                            alignSelf: 'center',
                            justifyContent: 'center', },
  s1wvawpk: { paddingLeft: 5,
                            alignSelf: 'flex-start', },
  s15kjfec: { alignSelf: 'center',
                            justifyContent: 'center',
                            flex: 1, },
  s1ibxfvm: { flex: 1,
                                    alignItems: 'center',
                                    flexDirection: 'row-reverse',
                                    alignContent: 'center',
                                    justifyContent: 'space-between',
                                    alignSelf: 'center', },
  s1w9jax6: { height: 20,
                                alignSelf: 'center',
                                justifyContent: 'center',
                                alignContent: 'center',
                                alignItems: 'center', },
  sel5u4x: { alignSelf: 'flex-start', },
  s13vq1ro: { flex: 1,
                            flexDirection: 'row-reverse',
                            marginVertical: 8,
                            marginHorizontal: 30, },
  s1t3x81j: { paddingLeft: 5,
                                alignSelf: 'flex-start',
                                paddingTop: 3, },
  sj2wrcv: { width: 20, height: 21.5 },
  s1abh5gv: { marginVertical: 0,
                        alignItems: 'center',
                        alignContent: 'center', },
  s1halj0w: { flexDirection: 'row-reverse',
                        marginVertical: 15,
                        alignItems: 'center',
                        alignContent: 'center', },
  s1mkhdak: { height: 22,
                            alignSelf: 'center',
                            justifyContent: 'center',
                            alignContent: 'center',
                            alignItems: 'center', },
  s4seh4: { alignSelf: 'center', resizeMode: 'contain', width: 19, height: 19 },
  smzfpjj: { flexDirection: 'row-reverse',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    alignContent: 'center',
                    paddingHorizontal: 20,
                    marginVertical: 15, },
  sp1oovy: { flexDirection: 'row-reverse',
                        alignItems: 'center',
                        alignContent: 'center', },
  s1vehies: { borderBottomColor: '#afb0b2',
                    borderBottomWidth: 1,
                    paddingBottom: 25,
                    width: winWidth - 40 - 25,
                    alignSelf: 'center',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 175, },
  sgn9zdf: { width: '100%', height: '100%' },
  swyj6dg: { flexDirection: 'row-reverse',
                    alignItems: 'center',
                    alignContent: 'center',
                    justifyContent: 'space-between',
                    marginVertical: 15,
                    marginHorizontal: 15, },
  s1tfq6yp: { flexDirection: 'row-reverse', },
  s18nceiw: { alignSelf: 'center',
                        justifyContent: 'center', },
  s1jiyvza: { alignItems: 'center',
                            flexDirection: 'row-reverse',
                            alignContent: 'center',
                            justifyContent: 'space-between',
                            alignSelf: 'center', }
});

export default withTranslation()(CheckTransSlider);
