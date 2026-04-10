/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-unused-vars */
import React, {Fragment, PureComponent} from 'react';
import {
    ActivityIndicator,
    Animated,
    BackHandler,
    Image,
    Keyboard,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Modal from '../../../components/Modal/AppModal';
import {SafeAreaView} from 'react-native-safe-area-context';
import {connect} from 'react-redux';
import {withTranslation} from 'react-i18next';
import {goTo, goToBack, sp} from '../../../utils/func';
import {
    companyDetailsApi,
    getFoldersApi,
    getUploadUrlApi,
    updateFavoriteApi,
    updateLastUseDateApi,
} from '../../../api';
import {IS_IOS} from '../../../constants/common';
import {KeyboardAwareSectionList} from 'react-native-keyboard-aware-scroll-view';
import {colors, fonts} from '../../../styles/vars';
import Loader from '../../../components/Loader/Loader';
import RowCompany from './components/RowCompany';
import CameraModal from './components/CameraModal';
import Folders from './components/Folders';
import RNFS from 'react-native-fs';
import commonStyles from '../../../styles/styles';
import CustomIcon from '../../../components/Icons/Fontello';
import styles from './UploadingDocumentsStyles';
import {Icon} from '@rneui/base';
// import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import {setOpenedBottomSheet} from '../../../redux/actions/user';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import {PDFDocument} from 'pdf-lib';
// import IconFontAwesome from 'react-native-vector-icons/FontAwesome';
import {selectCompany} from '../../../redux/actions/company';
import {getAccounts} from '../../../redux/actions/account';
import DeviceInfo from 'react-native-device-info';
import Upload, {ensurePostNotificationsPermission} from '../../../utils/BackgroundUploader';
import {BASE_URL} from '../../../constants/config';

const AnimatedSectionList = Animated.createAnimatedComponent(
    KeyboardAwareSectionList,
);

class ScrollCompWithHeader extends PureComponent {
    static listRef = null;

    componentWillUnmount() {
        ScrollCompWithHeader.listRef = null;
    }

    render() {
        const {children, props, hasData, hasDataSearch, inProgress} = this.props;
        const stickyHeaderIndices = props.stickyHeaderIndices;
        return (
            <ScrollView
                ref={scrollView => {
                    if (scrollView) {
                        ScrollCompWithHeader.listRef = scrollView;
                    }
                }}
                {...this.props.props}
                stickyHeaderIndices={stickyHeaderIndices.map(i => i)}>
                {inProgress && (
                    <View
                        style={__inlineStyles.s1gmm1c2}>
                        <ActivityIndicator color="#999999"/>
                    </View>
                )}

                {!inProgress && !hasData && (
                    <View
                        style={__inlineStyles.stz9shq}
                        contentContainerStyle={[
                            {
                                flexGrow: 1,
                                paddingTop: 0,
                                paddingBottom: 0,
                            },
                        ]}>
                        <View style={commonStyles.horizontalCenterContainer}>
                            <CustomIcon
                                name="no-data"
                                size={56}
                                color={'#022258'}
                                style={__inlineStyles.s3qjf7b}
                            />

                            <Text
                                style={{
                                    fontSize: sp(22),
                                    marginTop: 15,
                                    marginBottom: 18,
                                    color: '#022258',
                                    textAlign: 'center',
                                    fontFamily: fonts.semiBold,
                                }}>
                                {'לא נמצאו חברות'}
                            </Text>
                        </View>
                    </View>
                )}

                {!inProgress && hasData && !hasDataSearch && (
                    <View
                        style={__inlineStyles.stz9shq}
                        contentContainerStyle={[
                            {
                                flexGrow: 1,
                                paddingTop: 0,
                                paddingBottom: 0,
                            },
                        ]}>
                        <View style={commonStyles.horizontalCenterContainer}>
                            <CustomIcon
                                name="no-data"
                                size={56}
                                color={'#022258'}
                                style={__inlineStyles.s3qjf7b}
                            />

                            <Text
                                style={{
                                    fontSize: sp(22),
                                    marginTop: 15,
                                    marginBottom: 18,
                                    color: '#022258',
                                    textAlign: 'center',
                                    fontFamily: fonts.semiBold,
                                }}>
                                {'לא נמצאו חברות לסינון המבוקש'}
                            </Text>
                        </View>
                    </View>
                )}
                {children}
            </ScrollView>
        );
    }
}

class UploadingDocumentsScreen extends PureComponent {
    inputRef = null;
    _uploadSubs = [];

    constructor(props) {
        super(props);
        this.state = {
            isLessMemory: false,
            isLayoutComplete: false,
            query: null,
            companyDetails: [],
            refreshing: false,
            scrollAnim: new Animated.Value(0),
            inProgress: true,
            fadeAnim: new Animated.Value(0),
            files: {},
            folders: {},
            modalAlert: {
                visible: false,
                children: {
                    header: null,
                    body: null,
                    footer: null,
                },
                funcPressScope: null,
                styleWrap: null,
            },
        };
    }

    componentDidMount() {
        this.backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
        this.getCompanyDetails();
        if (!IS_IOS) {
            DeviceInfo.getMaxMemory().then(res => {
                let isLessMemory = false;
                const bytes = res;
                const decimals = 2;
                if (bytes === 0) {
                    isLessMemory = true;
                } else {
                    const k = 1024;
                    const dm = decimals < 0 ? 0 : decimals;
                    // const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
                    const i = Math.floor(Math.log(bytes) / Math.log(k));
                    if (i < 2) {
                        isLessMemory = true;
                    } else if (i > 2) {
                        isLessMemory = false;
                    } else if (i === 2) {
                        isLessMemory =
                            parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) < 350;
                    }
                }

                this.setState({isLessMemory: isLessMemory});
            });
        }
    }

    getCompanyDetails = () => {
        this.setState({
            inProgress: true,
        });
        companyDetailsApi
            .get()
            .then(companyDetails => {
                console.log(companyDetails);
                const objParamas = this.props?.route?.params?.objParamas;
                if (objParamas) {
                    const item = companyDetails.find(
                        it => it.companyId === objParamas.companyId,
                    );
                    if (item) {
                        if (objParamas.action === 'openCameraAndCameraRollTrue') {
                            this.openCameraAndCameraRoll(item, true)();
                        } else if (objParamas.action === 'openCameraAndCameraRollFalse') {
                            this.openCameraAndCameraRoll(item, false)();
                        } else if (objParamas.action === 'getFolders') {
                            this.getFolders(item)();
                        }
                    }

                    this.setState({
                        currentOpenItemIndexSlideInside: objParamas.companyId,
                    });
                    delete this.props?.route?.params?.objParamas;
                }
                this.setState(
                    {
                        companyDetails,
                        inProgress: false,
                        isLayoutComplete: true,
                    },
                    () => {
                        this.filterAll();
                    },
                );
            })
            .catch(() => {
                this.setState(
                    {
                        inProgress: false,
                        isLayoutComplete: true,
                        companyDetails: [],
                    },
                    () => {
                        this.filterAll();
                    },
                );
            });
    };

    filterAll = () => {
        const {companyDetails, query} = this.state;
        let dataCompanyDetails = companyDetails;
        if (query !== null && query !== '') {
            dataCompanyDetails = dataCompanyDetails.filter(
                it =>
                    (it.companyName &&
                        it.companyName
                            .toString()
                            .toLowerCase()
                            .includes(query.toLowerCase())) ||
                    (it.companyHp &&
                        it.companyHp
                            .toString()
                            .toLowerCase()
                            .includes(query.toLowerCase())),
            );
        }

        const companyDetailsArr = [];
        if (dataCompanyDetails && dataCompanyDetails.length) {
            const favorite = dataCompanyDetails.filter(item => item.favorite);
            if (favorite.length) {
                const isHebrew = favorite
                    .filter(it => /[\u0590-\u05FF]/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isEnglish = favorite
                    .filter(it => /^[A-Za-z]+$/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isNumbers = favorite
                    .filter(it => /^[0-9]+$/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isOthers = favorite
                    .filter(
                        it =>
                            !/^[A-Za-z]+$/.test(it.companyName) &&
                            !/^[0-9]+$/.test(it.companyName) &&
                            !/[\u0590-\u05FF]/.test(it.companyName),
                    )
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                companyDetailsArr.push({
                    title: 'מועדפים',
                    data: isHebrew.concat(isEnglish, isNumbers, isOthers),
                });
            }
            const regular = dataCompanyDetails.filter(item => !item.favorite);
            if (regular.length) {
                const isHebrew = regular
                    .filter(it => /[\u0590-\u05FF]/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isEnglish = regular
                    .filter(it => /^[A-Za-z]+$/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isNumbers = regular
                    .filter(it => /^[0-9]+$/.test(it.companyName))
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                const isOthers = regular
                    .filter(
                        it =>
                            !/^[A-Za-z]+$/.test(it.companyName) &&
                            !/^[0-9]+$/.test(it.companyName) &&
                            !/[\u0590-\u05FF]/.test(it.companyName),
                    )
                    .sort((a, b) => (a.companyName > b.companyName ? 1 : -1));
                companyDetailsArr.push({
                    title: 'חברות',
                    data: isHebrew.concat(isEnglish, isNumbers, isOthers),
                });
            }
        }

        this.setState(
            {
                companyDetailsArr,
            },
            () => {
                this.setState({
                    refreshing: false,
                });
            },
        );
    };

    componentWillUnmount() {
        if (this.backHandlerSubscription && this.backHandlerSubscription.remove) {
            this.backHandlerSubscription.remove();
        }
        this._uploadSubs.forEach(s => s?.remove?.());
        this._uploadSubs = [];
        this.inputRef = null;
    }

    handleBackPress = () => {
        if (this.state.cameraModalOpen) {
            this.closeCameraAndCameraRoll();
        } else {
            this.props.dispatch(setOpenedBottomSheet(false));
            goToBack(this.props.navigation);
        }
        return true;
    };

    renderFakeHeaderTop = () => {
        return (
            <Animated.View
                style={__inlineStyles.si8izjc}
            />
        );
    };

    handleScrollEnd = e => {
        this.setState({currentScrollPosition: e.nativeEvent.contentOffset.y});
        Keyboard.dismiss();
    };

    _onRefresh = () => {
        this.setState({refreshing: true});
        this.getCompanyDetails();
    };

    handleItemToggle = item => () => {
        const {dispatch} = this.props;
        const {currentOpenItemIndexSlideInside} = this.state;
        this.setState({
            currentOpenItemIndexSlideInside:
                currentOpenItemIndexSlideInside === item.companyId
                    ? null
                    : item.companyId,
        });

        return dispatch(selectCompany(item.companyId))
            .then(() => dispatch(getAccounts()))
            .then(() => {
            });
    };

    renderScrollItem = ({item}) => {
        const {currentOpenItemIndexSlideInside, companyDetails} = this.state;

        return (
            <RowCompany
                getFolders={this.getFolders}
                oneRow={companyDetails && companyDetails.length === 1}
                openCameraAndCameraRoll={this.openCameraAndCameraRoll}
                updateFavorite={this.updateFavorite}
                isOpen={currentOpenItemIndexSlideInside === item.companyId}
                onItemToggle={this.handleItemToggle(item)}
                item={item}
            />
        );
    };
    renderDataSectionHeader = ({section}) => {
        return (
            <View
                style={__inlineStyles.s4kxyap}>
                <View
                    style={__inlineStyles.s4czdmo}
                />

                <View
                    style={__inlineStyles.ssd523n}>
                    <Text
                        style={{
                            paddingHorizontal: 6,
                            fontSize: sp(18),
                            color: '#022258',
                            fontFamily: fonts.semiBold,
                            paddingBottom: 6.5,
                        }}>
                        {section.title}
                    </Text>
                </View>
            </View>
        );
    };

    handleChangeQuery = query => {
        console.log(query);
        this.setState({query: query}, () => {
            this.filterAll();
        });
    };

    handleSearch = () => {
        const {query} = this.state;
        this.setState({query}, () => {
            if (!query || (query && query.length !== 1)) {
                this.filterAll();
            }
        });
    };

    containerTouched = () => {
        if (this.inputRef && this.inputRef.blur) {
            this.inputRef.blur();
        }
        return false;
    };
    handleSetRef = ref => {
        this.inputRef = ref;
    };
    handleCloseKeyboard = () => {
        Keyboard.dismiss();
    };

    updateFavorite = item => () => {
        const {companyDetails} = this.state;
        const companyDetailsEdit = companyDetails.slice();
        item.favorite = !item.favorite;
        console.log(item);
        companyDetailsEdit.find(it => it.companyId === item.companyId).favorite =
            item.favorite;
        this.setState(
            {
                refreshing: true,
                companyDetails: companyDetailsEdit,
            },
            () => {
                this.filterAll();
                updateFavoriteApi
                    .post({
                        body: {
                            companyId: item.companyId,
                            favorite: item.favorite,
                        },
                    })
                    .then(res => {
                    })
                    .catch(() => {
                    });
            },
        );
    };

    openCameraAndCameraRoll = (item, isExpense, folderItem) => () => {
        this.setState({
            cameraModalOpen: {
                folderItem: folderItem || false,
                item,
                isExpense,
            },
        });
    };

    closeCameraAndCameraRoll = () => {
        this.setState({
            cameraModalOpen: false,
        });
    };

    closeFolderModal = () => {
        this.setState({
            folders: {},
        });
    };
    renderItemSeparator = () => {
        return (
            <View
                style={__inlineStyles.s1774vex}>
                <View
                    style={__inlineStyles.s4czdmo}
                />

                <View
                    style={__inlineStyles.s1e2d67q}
                />
            </View>
        );
    };

    imageToPdf = images => {
        return new Promise(async resolve => {
            const pdfDoc = await PDFDocument.create();
            for (const file of images) {
                let realUrl = '';
                if (IS_IOS && !file.uri.includes('file://')) {
                    realUrl = await this.getAssetFileAbsolutePath(file.uri);
                } else {
                    realUrl = file.uri;
                }
                try {
                    const uri = await this.resizeImage(realUrl);
                    const getBase64 = await RNFS.readFile(uri, 'base64');
                    const jpgImage = await pdfDoc.embedJpg(getBase64);
                    const jpgDims = jpgImage.scale(1);
                    const page = pdfDoc.addPage();

                    let outputWidth = jpgDims.width;
                    let outputHeight = jpgDims.height;
                    const width = page.getWidth();
                    const height = page.getHeight();

                    if (jpgDims.width > width || jpgDims.height > height) {
                        const inputImageAspectRatio = jpgDims.width / jpgDims.height;
                        if (jpgDims.width > width) {
                            outputWidth = width;
                            outputHeight = width / inputImageAspectRatio;
                        } else if (jpgDims.height > height) {
                            outputHeight = height;
                            outputWidth = height * inputImageAspectRatio;
                        }
                    }
                    page.drawImage(jpgImage, {
                        x: (width - outputWidth) / 2,
                        y: 0,
                        width: outputWidth,
                        height: outputHeight,
                    });
                } catch (err) {
                    console.log(err);
                }
            }

            const nameOfFile = `${images[0].name}_${new Date().getTime()}_merge.pdf`;
            const pdfPath = `${RNFS.TemporaryDirectoryPath}${nameOfFile}`;
            const base64DataUri = await pdfDoc.saveAsBase64();
            // console.log(base64DataUri, pdfPath);
            RNFS.writeFile(pdfPath, base64DataUri, 'base64')
                .then(success => {
                    console.log('FILE WRITTEN!', pdfPath);
                    resolve({
                        type: 'application/pdf',
                        uri: 'file://' + pdfPath,
                        name: nameOfFile,
                        parent: true,
                        srcFromFolders: false, //important for prevent resize later
                    });
                })
                .catch(err => {
                    resolve(null);
                    console.log(err.message);
                });
        });
    };

    uploadPhotos = async photosSelected => {
        const {companyDetails, cameraModalOpen} = this.state;
        const dataItem = Object.assign({}, cameraModalOpen);
        const modalAlertLoader = Object.assign({}, this.state.modalAlert);
        modalAlertLoader.visible = true;
        modalAlertLoader.funcPressScope = null;
        modalAlertLoader.children = {
            header: null,
            body: () => {
                return (
                    <View
                        style={__inlineStyles.s195uzi6}>
                        <View
                            style={__inlineStyles.s1hcxjv2}>
                            <Text
                                style={{
                                    paddingHorizontal: 20,
                                    color: '#022258',
                                    fontSize: sp(18),
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                    paddingBottom: 10,
                                    marginBottom: 10,
                                }}>
                                {'מעבד קבצים'}
                            </Text>

                            <ActivityIndicator color="#999999"/>
                        </View>
                    </View>
                );
            },
            footer: null,
        };
        modalAlertLoader.styleWrap = {
            backgroundColor: 'white',
            borderRadius: 8,
            position: 'absolute',
            top: 160,
            right: '50%',
            marginRight: -160,
            height: 150,
            width: 320,
            flexDirection: 'column',
        };
        this.setState({
            modalAlert: modalAlertLoader,
        });
        for (let i = 0; i < photosSelected.length; i++) {
            let file = photosSelected[i];
            if (file.mergeFiles) {
                const pathPdf = await this.imageToPdf(file.mergeFiles);
                console.log(pathPdf);
                if (pathPdf) {
                    photosSelected[i] = pathPdf;
                }
            }
        }
        photosSelected = photosSelected.filter(it => it.mergeFiles === undefined);
        console.log('photosSelected', photosSelected);

        let text =
            (photosSelected.length === 1
                ? 'מסמך '
                : photosSelected.length + ' מסמכים') +
            (photosSelected.length === 1 ? ' נשלח' : ' נשלחו') +
            (dataItem && dataItem.folderItem
                ? ' לתיקיית ' + dataItem.folderItem.folderName
                : ' לפיענוח');

        if (companyDetails && companyDetails.length > 1) {
            text =
                (photosSelected.length === 1
                    ? 'מסמך '
                    : photosSelected.length + ' מסמכים ') +
                'של חברת ' +
                dataItem.item.companyName +
                '\n' +
                (photosSelected.length === 1 ? 'נשלח' : 'נשלחו') +
                (dataItem && dataItem.folderItem
                    ? ' לתיקיית ' + dataItem.folderItem.folderName
                    : ' לפיענוח');
        }
        modalAlertLoader.visible = false;
        this.setState(
            {
                modalAlert: modalAlertLoader,
                files: {
                    companyDetailsItem: dataItem,
                    photosSelected,
                },
                cameraModalOpen: false,
            },
            () => {
                const modalAlert = Object.assign({}, this.state.modalAlert);
                modalAlert.visible = true;
                modalAlert.funcPressScope = this.sendPhotos;
                modalAlert.children = {
                    header: null,
                    body: (
                        <Text
                            style={{
                                paddingHorizontal: 20,
                                color: '#022258',
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                                textAlign: 'right',
                            }}>
                            {text}
                        </Text>
                    ),
                    footer: (
                        <View
                            style={__inlineStyles.s175kdxd}>
                            <TouchableOpacity
                                onPress={this.closeAlertModal}
                                style={__inlineStyles.s1y5xs49}>
                                <Text
                                    style={{
                                        color: '#038ed6',
                                        fontSize: sp(18),
                                        fontFamily: fonts.semiBold,
                                    }}>
                                    {'ביטול'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ),
                };
                modalAlert.styleWrap = {
                    backgroundColor: 'white',
                    borderRadius: 8,
                    position: 'absolute',
                    top: 160,
                    right: '50%',
                    marginRight: -160,
                    height: companyDetails && companyDetails.length > 1 ? 150 : 120,
                    width: 320,
                    flexDirection: 'column',
                };
                this.setState(
                    {
                        modalAlert,
                    },
                    () => {
                        setTimeout(() => {
                            if (
                                this.state.modalAlert.visible &&
                                !this.state.modalAlert.showCancelAlert
                            ) {
                                console.log('send');
                                this.sendPhotos();
                            } else {
                                console.log('dont send');
                            }
                        }, 3000);
                    },
                );
            },
        );
    };

    closeAlertModalHandle = () => {
        this.closeAlertModal(true);
    };

    closeAlertModal = dontShowCancelAlert => {
        const {fadeAnim} = this.state;
        const showCancelAlert = dontShowCancelAlert !== true;
        const modalAlert = Object.assign({}, this.state.modalAlert);
        modalAlert.visible = showCancelAlert;
        modalAlert.children = {
            header: null,
            body: !showCancelAlert ? null : (
                <Animated.View
                    style={[__inlineStyles.sczhe3, {opacity: fadeAnim}]}>
                    <Text
                        style={{
                            alignSelf: 'center',
                            color: '#ffffff',
                            fontSize: sp(16.5),
                            fontFamily: fonts.regular,
                            textAlign: 'center',
                        }}>
                        {'השליחה בוטלה'}
                    </Text>
                </Animated.View>
            ),
            footer: null,
        };
        modalAlert.showCancelAlert = showCancelAlert;
        modalAlert.funcPressScope = !showCancelAlert
            ? null
            : this.closeAlertModalHandle;
        modalAlert.styleWrap = !showCancelAlert
            ? null
            : {
                position: 'absolute',
                top: '50%',
                right: '50%',
                marginRight: -130.75,
                height: 40,
                width: 261.5,
                flexDirection: 'column',
                marginTop: -20,
            };
        if (showCancelAlert) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }).start(() => {
                setTimeout(() => {
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }).start(() => {
                        this.closeAlertModal(true);
                    });
                }, 3000);
            });
        } else {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
        this.setState(
            {
                modalAlert,
            },
            () => {
            },
        );
    };

    dataURLtoFile = (dataUrl, filename, type) => {
        const mime = type;
        // eslint-disable-next-line no-undef
        const bstr = atob(dataUrl);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }

        return new File([u8arr], filename, {
            type: mime,
            lastModified: new Date().getTime(),
            endings: 'endings',
        });
        // return (fetch(dataUrl)
        //   .then(function (res) {
        //     return res.blob()
        //   })
        //   .then(function (buf) {
        //     console.log('buf', buf)
        //
        //     // eslint-disable-next-line no-undef
        //     return new File([buf], filename, { type: type, lastModified: new Date().getTime() })
        //   })
        // )
    };

    getAssetFileAbsolutePath = async assetPath => {
        // console.log("assetPath---------assetPath------assetPath------", assetPath);
        let dest = `${RNFS.TemporaryDirectoryPath}${Math.random()
            .toString(36)
            .substring(7)}.jpg`;
        try {
            let absolutePath = await RNFS.copyAssetsFileIOS(assetPath, dest, 0, 0);
            console.log(absolutePath);
            return absolutePath;
        } catch (err) {
            console.log(err);
        }
    };

    getMimeType = async (uri) => {
        try {
            const req = new XMLHttpRequest();
            req.open('GET', uri, true);
            req.responseType = 'blob';
            const type = await new Promise((resolve) => {
                req.onload = () => resolve(req.response?.type || '');
                req.onerror = () => resolve('');
                req.send(null);
            });
            if (type) return type;
        } catch {
        }
        const name = (uri.split('?')[0] || '').toLowerCase();
        if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg';
        if (name.endsWith('.png')) return 'image/png';
        if (name.endsWith('.pdf')) return 'application/pdf';
        return 'application/octet-stream';
    };

    resizeImage = urlOrg => {
        return new Promise(resolve => {
            Image.getSize(
                urlOrg,
                (width, height) => {
                    const megapixel = Math.round((width * height) / 1024000);
                    ImageResizer.createResizedImage(
                        urlOrg,
                        width,
                        height,
                        'JPEG',
                        megapixel < 6 ? 100 : 98,
                        0,
                        undefined,
                        true,
                    )
                        .then(({uri}) => {
                            resolve(uri);
                        })
                        .catch(err => {
                            console.log(err);
                            resolve(urlOrg);
                        });
                },
                error => {
                    console.log(error);
                    resolve(urlOrg);
                },
            );
        });
    };

    sendPhotos = async () => {
        const {files} = this.state;

        if (this.state.modalAlert.visible) {
            console.log('send and close');
            // this.closeAlertModal(true)
        } else {
            console.log('only send');
        }

        const modalAlert = Object.assign({}, this.state.modalAlert);
        modalAlert.visible = true;
        modalAlert.funcPressScope = null;
        modalAlert.children = {
            header: null,
            body: () => {
                return (
                    <View
                        style={__inlineStyles.s195uzi6}>
                        <View
                            style={__inlineStyles.s1hcxjv2}>
                            <Text
                                style={{
                                    paddingHorizontal: 20,
                                    color: '#022258',
                                    fontSize: sp(18),
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                    paddingBottom: 10,
                                }}>
                                {this.state.statusUpload}
                            </Text>

                            <ActivityIndicator color="#999999"/>
                        </View>

                        <View
                            style={[__inlineStyles.szg1exw]}>
                            <ScrollView style={{flexGrow: 0}}
                                        keyboardShouldPersistTaps="always"
                                        nestedScrollEnabled={true}
                                        showsVerticalScrollIndicator={true}
                                        contentContainerStyle={{paddingBottom: 10}}>
                                {this.state.files.photosSelected.map((c, i) => {
                                    return (
                                        <View
                                            key={i}
                                            style={[
                                                {
                                                    paddingHorizontal: 15,
                                                    height: 65,
                                                    flexDirection: 'column',
                                                    flex: 1,
                                                    width: '100%',
                                                },
                                            ]}>
                                            <View style={styles.bar}>
                                                <View
                                                    style={[
                                                        styles.fillBar,
                                                        {
                                                            backgroundColor: c.error
                                                                ? '#cd1010'
                                                                : c.progress >= 100
                                                                    ? '#229f88'
                                                                    : '#022258',
                                                            borderBottomRightRadius:
                                                                c.progress >= 100 ? 4 : 0,
                                                            borderTopRightRadius: c.progress >= 100 ? 4 : 0,
                                                            width: c.progress ? c.progress + '%' : '0%',
                                                        },
                                                    ]}
                                                />
                                                {!c.error && c.progress >= 100 && (
                                                    <CustomIcon
                                                        style={__inlineStyles.s1wx14ap}
                                                        name={'tick'}
                                                        size={14}
                                                        color={'#ffffff'}
                                                    />
                                                )}
                                                {c.error && (
                                                    <Icon
                                                        type="material-community"
                                                        style={__inlineStyles.s1wx14ap}
                                                        name="close"
                                                        size={14}
                                                        color={'#ffffff'}
                                                    />
                                                )}
                                            </View>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                                style={{
                                                    color: '#022258',
                                                    fontSize: sp(12),
                                                    fontFamily: fonts.regular,
                                                    textAlign: 'center',
                                                }}>
                                                {c.name}
                                            </Text>
                                            <Text
                                                style={{
                                                    color: '#022258',
                                                    fontSize: sp(14),
                                                    fontFamily: fonts.semiBold,
                                                    textAlign: 'center',
                                                }}>
                                                {c.progress ? c.progress : '0'}
                                                {'%'}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    </View>
                );
            },
            footer: (
                <View style={__inlineStyles.s175kdxd}>
                    <TouchableOpacity
                        onPress={this.handleCancelAllUploads}
                        style={__inlineStyles.s1y5xs49}
                        testID="cancel-all-uploads-btn"
                    >
                        <Text
                            style={{
                                color: '#cd1010',
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                            }}
                        >
                            {'בטל הכל'}
                        </Text>
                    </TouchableOpacity>
                </View>
            ),
        };
        modalAlert.styleWrap = {
            backgroundColor: 'white',
            borderRadius: 8,
            position: 'absolute',
            top: 160,
            right: '50%',
            marginRight: -160,
            height: 440,
            width: 320,
            flexDirection: 'column',
        };
        this.setState({
            modalAlert,
            statusUpload: 'זיהוי נתיב קבצים',
        });

        for (const file of files.photosSelected) {
            let realUrl = '';
            if (
                IS_IOS &&
                !file.uri.includes('file://') &&
                file.type !== 'application/pdf'
            ) {
                realUrl = await this.getAssetFileAbsolutePath(file.uri);
            } else {
                realUrl = file.uri;
            }
            try {
                // const getBase64 = await RNFS.readFile(realUrl, 'base64')
                // console.log(getBase64)
                // const dataUri = 'data:' + file.type + ';base64,' + getBase64

                // const createFile = this.dataURLtoFile(getBase64, file.name, file.type)
                // file.createFile = createFile
                file.type = await this.getMimeType(realUrl);
                file.uri = file.srcFromFolders
                    ? await this.resizeImage(realUrl)
                    : realUrl;

                console.log("-------file.uri------", file.uri);

                file.progress = 0;
            } catch (err) {
                console.log(err);
            }
        }
        this.setState({
            statusUpload: 'בקשת כתובות אמזון להעלאת קבצים',
        });
        console.log(files.photosSelected);
        getUploadUrlApi
            .post({
                body: {
                    companyId: files.companyDetailsItem.item.companyId,
                    files: files.photosSelected.map(item => {
                        return {
                            fileName: item.name,
                            fileType: item.type,
                            parent: !!item.parent,
                        };
                    }),
                    folderId: files.companyDetailsItem.folderItem
                        ? files.companyDetailsItem.folderItem.folderId
                        : null,
                    status: files.companyDetailsItem.folderItem
                        ? 'ARCHIVE'
                        : 'WAIT_FOR_CARE',
                    expense: files.companyDetailsItem.folderItem
                        ? files.companyDetailsItem.isExpense
                        : files.companyDetailsItem.isExpense
                            ? 1
                            : 0,
                    uploadSource: 'MOBILE',
                },
            })
            .then(response => {
                if (files.companyDetailsItem.folderItem) {
                    updateLastUseDateApi
                        .post({
                            body: {
                                uuid: files.companyDetailsItem.folderItem.folderId,
                            },
                        })
                        .then(r => {
                            console.log(r);
                        })
                        .catch(error => {
                            console.error('Error:', error);
                        });
                }
                const urlsFiles = response;
                console.log('responseFiles', urlsFiles);
                this.senderUpload(urlsFiles);
            })
            .catch(error => {
                console.error('Error:', error);
            });
    };

    handleCancelAllUploads = async () => {
        try {
            this.setState({statusUpload: 'מבטל העלאה...'});
            await Upload.stopAllUploads();
        } catch (e) {
            console.log('stopAllUploads failed', e);
        }
    };
    senderUpload = async (urlsFiles) => {
        const {files} = this.state;
        this.setState({statusUpload: 'תהליך העלאת קבצים'});

        await ensurePostNotificationsPermission();

        let completeUpload = 0;
        let completeRun = 0;

        const updateFileAt = (index, patch) => {
            const next = {...this.state.files};
            const arr = next.photosSelected.slice();
            arr[index] = {...arr[index], ...patch};
            next.photosSelected = arr;

            this.setState(
                {files: next, statusUpload: 'תהליך העלאת קבצים'}
            )
        };

        const finalizeIfAllDone = () => {
            const total = this.state.files.photosSelected.length;
            if (completeRun === total) {
                const ok = completeUpload === total;
                this.setState(
                    {statusUpload: ok ? 'הקבצים הועלו בהצלחה!' : 'חלק מהקבצים לא הועלו בהצלחה!'},
                    () => setTimeout(() => this.closeAlertModal(true), 500)
                );
                if (files.companyDetailsItem.folderItem) {
                    this.getFolders(files.companyDetailsItem.item)();
                }
            }
        };

        const doFallback = async (index) => {
            try {
                const file = files.photosSelected[index];
                const toIOSFileUrl = (u) => {
                    if (!u) return u;
                    if (u.startsWith('file://')) return u;
                    if (u.startsWith('/')) return `file://${u}`;
                    return `file://${u}`;
                };

                const safePath = IS_IOS ? toIOSFileUrl(file.uri) : file.uri.replace('file://', '');

                const workaroundPath = urlsFiles.links[index]?.workaroundUploadUrl;
                if (!workaroundPath) {
                    updateFileAt(index, {error: true});
                    completeRun += 1;
                    finalizeIfAllDone();
                    return;
                }

                const fallbackOptions = {
                    url: `${BASE_URL}/ocr/upload-workaround/${encodeURIComponent(workaroundPath)}`,
                    path: safePath,
                    method: 'PUT',
                    type: 'raw',
                    headers: {'Content-Type': 'application/octet-stream'},
                    maxRetries: 1,
                    useUtf8Charset: false,
                };

                const {uploadId, unsubscribe} = await Upload.startUpload(fallbackOptions, {
                    onProgress: (data) => {
                        const pct = Math.round(Number(data?.progress || 0));
                        updateFileAt(index, {progress: pct});
                    },
                    onCompleted: (e) => {
                        console.log('UPLOAD COMPLETED', index, e);
                        updateFileAt(index, {progress: 100, error: false});
                        completeUpload += 1;
                        completeRun += 1;
                        try {
                            unsubscribe();
                        } catch {
                        }
                        finalizeIfAllDone();
                    },
                    onError: (e) => {
                        console.log('FALLBACK ERROR', index, e);
                        updateFileAt(index, {error: true});
                        completeRun += 1;
                        try {
                            unsubscribe();
                        } catch {
                        }
                        finalizeIfAllDone();
                    },
                    onCancelled: () => {
                        updateFileAt(index, {error: true});
                        completeRun += 1;
                        try {
                            unsubscribe();
                        } catch {
                        }
                        finalizeIfAllDone();
                    },
                });


                // אפשר לשמור uploadId אם תרצה לבטל מאוחר יותר
                // this._activeFallbackUploads.push(uploadId);

            } catch (e) {
                // אם אפילו ה-startUpload נכשל
                updateFileAt(index, {error: true});
                completeRun += 1;
                finalizeIfAllDone();
            }
        };

        files.photosSelected.forEach((file, index) => {
            const toIOSFileUrl = (u) => {
                if (!u) return u;
                if (u.startsWith('file://')) return u;
                if (u.startsWith('/')) return `file://${u}`;
                return `file://${u}`;
            };

            const safePath = IS_IOS ? toIOSFileUrl(file.uri) : file.uri.replace('file://', '');

            const name = (file?.name) || (file?.uri?.split('/').slice(-1)[0] || `file_${index}`);
            const primaryUrl = urlsFiles.links[index].s3UploadUrl;
            const ct = (file.type || '').toLowerCase() === 'image/jpg' ? 'image/jpeg' : (file.type || 'application/octet-stream');

            const options = {
                url: primaryUrl,
                path: safePath,
                method: 'PUT',
                type: 'raw',
                maxRetries: 2,
                headers: {'Content-Type': ct},
                clientUploadId: `file_${index}_${Date.now()}`,
                notification: {
                    enabled: true,
                    autoClear: true,
                    onProgressTitle: 'העלאת קובץ',
                    onProgressMessage: 'הקובץ ' + name + ' בתהליך העלאה...',
                    onCompleteTitle: 'סיום העלאה',
                    onCompleteMessage: 'ההעלאת קובץ ' + name + ' הסתיימה בהצלחה',
                    onErrorTitle: 'שגיאה',
                    onErrorMessage: 'ההעלאת קובץ ' + name + ' נכשלה',
                    onCancelledTitle: 'ההעלאה בוטלה',
                    onCancelledMessage: 'העלאת קובץ ' + name + ' בוטלה',
                },
                useUtf8Charset: false,
            };
            console.log('Upload options', options);
            (async () => {
                try {
                    const {uploadId, unsubscribe} = await Upload.startUpload(
                        options,
                        {
                            onProgress: (d) => {
                                const pct = Math.round(Number(d?.progress || 0));
                                updateFileAt(index, {progress: pct});
                            },
                            onCompleted: (e) => {
                                console.log('UPLOAD COMPLETED', index, e);
                                updateFileAt(index, {progress: 100, error: false});
                                completeUpload += 1;
                                completeRun += 1;
                                try {
                                    unsubscribe();
                                } catch {
                                }
                                finalizeIfAllDone();
                            },
                            onError: (e) => {
                                console.log('UPLOAD ERROR', index, e); // חשוב
                                try {
                                    unsubscribe();
                                } catch {
                                }
                                doFallback(index);
                            },
                            onCancelled: () => {
                                updateFileAt(index, {error: true});
                                completeRun += 1;
                                try {
                                    unsubscribe();
                                } catch {
                                }
                                finalizeIfAllDone();
                            },
                        }
                    );
                } catch (e) {
                    updateFileAt(index, {error: true});
                    completeRun += 1;
                    finalizeIfAllDone();
                }
            })();
        });
    };

    getFolders = companyDetailsItem => () => {
        this.setState(
            {
                folders: {
                    companyDetailsItem,
                },
            },
            () => {
                getFoldersApi
                    .post({
                        body: {
                            uuid: companyDetailsItem.companyId,
                        },
                    })
                    .then(folders => {
                        console.log(folders);
                        const foldersState = Object.assign({}, this.state.folders);
                        foldersState.folders = folders;
                        this.setState({
                            folders: foldersState,
                        });
                    })
                    .catch(error => {
                        console.log(error);
                    });
            },
        );
    };

    createFolder = () => {
    };

    linkToLanding = () => {
        const {navigation} = this.props;
        goTo(navigation, 'LANDING');
    };

    render() {
        const {user} = this.props;
        const {
            companyDetails,
            companyDetailsArr,
            refreshing,
            query,
            isLayoutComplete,
            inProgress,
            cameraModalOpen,
            isLessMemory,
            modalAlert,
            folders,
        } = this.state;
        if (!isLayoutComplete) {
            return <Loader overlay containerStyle={{backgroundColor: 'white'}}/>;
        }

        return (
            <Fragment>
                <SafeAreaView
                    edges={['bottom']}
                    onStartShouldSetResponder={this.containerTouched}
                    style={__inlineStyles.s17258dw}>
                    <View
                        style={__inlineStyles.s1pso3gt}>
                        <Text
                            style={{
                                textAlign: 'center',
                                alignSelf: 'center',
                                color: '#022258',
                                fontSize: sp(24),
                                fontFamily: fonts.semiBold,
                            }}>
                            שליחת מסמכים
                        </Text>
                    </View>
                    {companyDetails && companyDetails.length > 1 && (
                        <View
                            style={__inlineStyles.s18riaaz}>
                            <TextInput
                                ref={this.handleSetRef}
                                blurOnSubmit
                                onBlur={this.handleCloseKeyboard}
                                onEndEditing={this.handleCloseKeyboard}
                                autoCorrect={false}
                                autoCapitalize="sentences"
                                returnKeyType="search"
                                keyboardType="default"
                                style={[
                                    {
                                        direction: 'ltr',
                                        textAlign: 'right',
                                        flex: 1,
                                        height: 28,
                                        fontSize: sp(14),
                                        color: colors.blue32,
                                        fontFamily: fonts.regular,
                                        paddingVertical: 1,
                                        paddingHorizontal: 5,
                                    },
                                ]}
                                placeholder={'הקלידו שם חברה/ח.פ'}
                                placeholderTextColor={'#cac9c9'}
                                value={query}
                                multiline={false}
                                onChangeText={this.handleChangeQuery}
                                onSubmitEditing={this.handleSearch}
                                underlineColorAndroid="rgba(0,0,0,0)"
                            />
                            <Image
                                style={__inlineStyles.s17zsamr}
                                source={require('../../../../assets/searchIcon.png')}
                            />
                        </View>
                    )}

                    <AnimatedSectionList
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={this._onRefresh}
                            />
                        }
                        extraData={refreshing}
                        renderScrollComponent={props => (
                            <ScrollCompWithHeader
                                props={props}
                                propsPage={this.props}
                                inProgress={inProgress && !refreshing}
                                hasData={companyDetails && companyDetails.length > 0}
                                hasDataSearch={
                                    companyDetails &&
                                    companyDetails.length > 0 &&
                                    companyDetailsArr &&
                                    companyDetailsArr.length > 0
                                }
                            />
                        )}
                        bounces
                        bouncesZoom
                        enableOnAndroid={false}
                        removeClippedSubviews={
                            IS_IOS && companyDetailsArr && companyDetailsArr.length > 1
                        }
                        stickySectionHeadersEnabled={false}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        scrollEnabled
                        style={[
                            {
                                position: 'relative',
                            },
                        ]}
                        contentContainerStyle={[
                            {
                                backgroundColor: '#ffffff',
                                paddingTop: 0,
                                marginHorizontal: 22.5,
                            },
                        ]}
                        ListHeaderComponent={this.renderFakeHeaderTop}
                        scrollEventThrottle={IS_IOS ? 16 : 1}
                        sections={
                            companyDetailsArr && companyDetailsArr.length > 0
                                ? companyDetailsArr
                                : []
                        }
                        renderItem={this.renderScrollItem}
                        renderSectionHeader={
                            companyDetails && companyDetails.length === 1
                                ? null
                                : this.renderDataSectionHeader
                        }
                        ItemSeparatorComponent={null}
                        keyExtractor={(item, i) => `${item.companyId}_${i}`}
                        initialNumToRender={10}
                        maxToRenderPerBatch={8}
                        updateCellsBatchingPeriod={40}
                        windowSize={8}
                    />

                    {this.props.globalParams.ocrPilot !== undefined &&
                        this.props.globalParams.ocrPilot === 1 && (
                            <Fragment>
                                {companyDetails && companyDetails.length > 1 && (
                                    <TouchableOpacity
                                        onPress={this.linkToLanding}
                                        style={__inlineStyles.s16v6qri}>
                                        <Image
                                            style={__inlineStyles.s1p2ltqb}
                                            source={require('../../../../assets/diamond_right.png')}
                                        />

                                        <View
                                            style={__inlineStyles.s4ne68j}>
                                            <Text
                                                style={{
                                                    fontSize: sp(18),
                                                    color: '#141414',
                                                    fontFamily: fonts.bold,
                                                }}>
                                                {'תזרים מזומנים'}
                                            </Text>

                                            <Text
                                                style={{
                                                    fontSize: sp(18),
                                                    color: '#141414',
                                                    fontFamily: fonts.semiBold,
                                                }}>
                                                {' אוטומטי לעסק שלכם! '}
                                            </Text>
                                            <Icon
                                                type="font-awesome"
                                                name="angle-double-left"
                                                size={sp(16)}
                                                color={'#141414'}
                                                style={__inlineStyles.swqiemb}
                                            />
                                        </View>

                                        <Image
                                            style={__inlineStyles.s1p2ltqb}
                                            source={require('../../../../assets/diamond_left.png')}
                                        />
                                    </TouchableOpacity>
                                )}
                                {companyDetails && companyDetails.length === 1 && (
                                    <TouchableOpacity
                                        onPress={this.linkToLanding}
                                        style={__inlineStyles.sj2nd9m}>
                                        <Text
                                            style={{
                                                fontSize: sp(30),
                                                color: '#141414',
                                                fontFamily: fonts.bold,
                                                textAlign: 'center',
                                            }}>
                                            {'הצטרפו לאלפי בעלי עסקים'}
                                        </Text>
                                        <View
                                            style={__inlineStyles.s4ne68j}>
                                            <Text
                                                style={{
                                                    fontSize: sp(22.5),
                                                    color: '#141414',
                                                    fontFamily: fonts.semiBold,
                                                }}>
                                                {'שלקחו שליטה על'}
                                            </Text>

                                            <Text
                                                style={{
                                                    fontSize: sp(23.5),
                                                    color: '#141414',
                                                    fontFamily: fonts.bold,
                                                }}>
                                                {' ניהול התזרים '}
                                            </Text>

                                            <Text
                                                style={{
                                                    fontSize: sp(22.5),
                                                    color: '#141414',
                                                    fontFamily: fonts.semiBold,
                                                }}>
                                                {' שלהם!'}
                                            </Text>
                                        </View>

                                        <View
                                            style={__inlineStyles.sao0rop}>
                                            <Image
                                                style={__inlineStyles.s1p2ltqb}
                                                source={require('../../../../assets/diamond_right.png')}
                                            />

                                            <View
                                                style={__inlineStyles.s1a7wuu5}>
                                                <Text
                                                    style={{
                                                        fontSize: sp(17.5),
                                                        color: '#ffffff',
                                                        fontFamily: fonts.semiBold,
                                                        textAlign: 'center',
                                                    }}>
                                                    {'השארת פרטים'}
                                                </Text>
                                            </View>

                                            <Image
                                                style={__inlineStyles.s1p2ltqb}
                                                source={require('../../../../assets/diamond_left.png')}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                )}
                            </Fragment>
                        )}
                </SafeAreaView>

                {cameraModalOpen && (
                    <CameraModal
                        isLessMemory={isLessMemory}
                        uploadPhotos={this.uploadPhotos}
                        closeCameraAndCameraRoll={this.closeCameraAndCameraRoll}
                    />
                )}
                {folders && folders.companyDetailsItem !== undefined && (
                    <Folders
                        createFolder={this.createFolder}
                        getFolders={this.getFolders}
                        closeFolderModal={this.closeFolderModal}
                        folders={folders}
                        openCameraAndCameraRoll={this.openCameraAndCameraRoll}
                    />
                )}
                <Modal
                    animationType="none"
                    transparent
                    visible={modalAlert && modalAlert.visible}>
                    {modalAlert.funcPressScope ? (
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={modalAlert.funcPressScope}
                            style={{
                                flex: 1,
                                backgroundColor: modalAlert.showCancelAlert
                                    ? 'transparent'
                                    : 'rgba(0,0,0,0.75)',
                            }}>
                            <View
                                style={modalAlert.styleWrap ? modalAlert.styleWrap : {}}>
                                {modalAlert.children.header}

                                <View style={__inlineStyles.s1gs1nh1}>
                                    {modalAlert.children.body
                                        ? typeof modalAlert.children.body === 'function'
                                            ? modalAlert.children.body()
                                            : modalAlert.children.body
                                        : null}
                                </View>

                                {modalAlert.children.footer}
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <View
                            style={{
                                flex: 1,
                                backgroundColor: modalAlert.showCancelAlert
                                    ? 'transparent'
                                    : 'rgba(0,0,0,0.75)',
                            }}>
                            <View
                                style={modalAlert.styleWrap ? modalAlert.styleWrap : {}}>
                                {modalAlert.children.header}

                                <View style={__inlineStyles.s1gs1nh1}>
                                    {modalAlert.children.body
                                        ? typeof modalAlert.children.body === 'function'
                                            ? modalAlert.children.body()
                                            : modalAlert.children.body
                                        : null}
                                </View>

                                {modalAlert.children.footer}
                            </View>
                        </View>
                    )}
                </Modal>

            </Fragment>
        );
    }
}


const __inlineStyles = StyleSheet.create({
    s1gmm1c2: {
        width: '98%',
        flexDirection: 'row-reverse',
        flex: 1,
        alignSelf: 'center',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
    },
    stz9shq: {
        backgroundColor: 'white',
        flex: 1,
        position: 'relative',
        marginTop: 15,
    },
    s3qjf7b: {marginTop: 15},
    si8izjc: {
        flex: 1,
        height: 0,
        backgroundColor: 'transparent',
    },
    s4kxyap: {
        flex: 1,
        height: 48.5,
        flexDirection: 'row-reverse',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    s4czdmo: {flex: 26.5,},
    ssd523n: {
        borderBottomColor: '#cdcdcd',
        borderBottomWidth: 1,
        flex: 319.5,
        height: 48.5,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    s1774vex: {
        flexDirection: 'row-reverse',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        flex: 1,
        height: 1,
    },
    s1e2d67q: {
        height: 1,
        backgroundColor: '#cdcdcd',
        flex: 319.5,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    s195uzi6: {
        flexDirection: 'column',
        width: '100%',
        flex: 1,
    },
    s1hcxjv2: {height: 100,},
    s175kdxd: {
        marginHorizontal: 20,
        height: 45,
        flexDirection: 'row-reverse',
        justifyContent: 'flex-end',
    },
    s1y5xs49: {width: 65,},
    sczhe3: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
        height: 40,
        width: 261.5,
        zIndex: 99,
        backgroundColor: '#022258',
        borderRadius: 20,
        marginBottom: 136,
    },
    szg1exw: {
        maxHeight: 200,
        width: '100%',
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
    },
    s1wx14ap: {
        position: 'absolute',
        top: 2,
        left: '48%',
    },
    s17258dw: {
        flex: 1,
        position: 'relative',
        flexGrow: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
    },
    s1pso3gt: {
        height: 42.5,
        flexDirection: 'row',
        justifyContent: 'center',
        marginHorizontal: 22.5,
    },
    s18riaaz: {
        height: 28,
        marginHorizontal: 22.5,
        flexDirection: 'row-reverse',
        borderBottomColor: '#022258',
        borderBottomWidth: 1,
    },
    s17zsamr: {
        width: 21,
        height: 21,
    },
    s16v6qri: {
        height: 53.5,
        paddingHorizontal: 22.5,
        flexDirection: 'row-reverse',
        backgroundColor: '#d5edf7',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    s1p2ltqb: {
        width: 29,
        height: 29,
    },
    s4ne68j: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        alignItems: 'center',
    },
    swqiemb: {marginRight: 5,},
    sj2nd9m: {
        height: 157,
        marginBottom: 34,
        paddingHorizontal: 22.5,
        flexDirection: 'column',
        backgroundColor: '#d5edf7',
        paddingVertical: 15,
    },
    sao0rop: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 20,
    },
    s1a7wuu5: {
        backgroundColor: '#022258',
        height: 33,
        width: 208,
        borderRadius: 4,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
    },
    s1gs1nh1: {
        flex: 1,
        flexDirection: 'row-reverse',
        justifyContent: 'flex-start',
        marginTop: 20,
    }
});

export default connect(state => ({
    user: state.user,
    currentCompanyId: state.currentCompanyId,
    globalParams: state.globalParams,
}))(withTranslation()(UploadingDocumentsScreen));
