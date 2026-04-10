/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-unused-vars */
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    NativeModules,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Modal from '../../../../components/Modal/AppModal';
import {SafeAreaView} from 'react-native-safe-area-context';
import React, {Fragment, PureComponent} from 'react'
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import {withTranslation} from 'react-i18next'
import {sp} from '../../../../utils/func'
import {IS_IOS, USER_SCREENS} from '../../../../constants/common'
import {fonts} from '../../../../styles/vars'
import CustomIcon from '../../../../components/Icons/Fontello'
import {Icon} from '@rneui/base'
// import Icons from 'react-native-vector-icons/MaterialCommunityIcons'
import {Camera, getCameraDevice} from 'react-native-vision-camera'
import LinearGradient from 'react-native-linear-gradient'
import Crop from './Crop'
import RNFS from 'react-native-fs'
import FastImage from "@d11/react-native-fast-image";
import ImageResizer from '@bam.tech/react-native-image-resizer';

const {PhotoPickerModule} = NativeModules;

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        top: 0,
        zIndex: 99,
    },
    preview: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        width: '100%',
    },
    capture: {
        alignSelf: 'center',
        width: 65,
        height: 65,
        borderRadius: 32.5,
        borderColor: 'white',
        borderWidth: 5,
        marginBottom: 20,
        marginTop: 'auto',
    },
    buttonContainer: {
        alignItems: 'flex-end',
        alignSelf: 'flex-start',
        bottom: 20,
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'absolute',
        left: 25,
        width: 65,
    },
    nav: {
        height: 33,
        alignSelf: 'center',
        flex: 1,
    },
    navText: {
        fontSize: sp(18),
        fontFamily: fonts.semiBold,
        textAlign: 'center',
    },
    rowAlbum: {
        height: 62.5,
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingRight: 6,
        alignContent: 'center',
    },
    photo: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    itemInvisible: {
        backgroundColor: 'transparent',
    },
    closeCameraAndCameraRoll: {
        position: 'absolute',
        top: 20,
        right: 17.5,
        zIndex: 9999,
        elevation: 9999,
    },
})
const toFileUri = (u) => (u?.startsWith('file://') ? u : `file://${u}`);
const stripFileScheme = (u) => (u || '').replace(/^file:\/\//, '');

class CameraModal extends PureComponent {
    _raf = null;
    _unmounted = false;

    constructor(props) {
        super(props)
        // const bbbb = Camera;
        // const aaaa = RNCameraNew;
        // const cccc = RNCamera;
        // debugger
        this.state = {
            showCamera: true,
            takingPhoto: false,
            format: null,
            aspectRatio: 4 / 3,
            zoom: 0,
            cameraId: null,
            cameraDevice: null,
            isLessMemory: props.isLessMemory,
            hasPermissionsCamera: IS_IOS,
            editPicture: false,
            cameraReady: false,
            cameraResolutionInMp: false,
            openModalMergeFiles: false,
            openModalEditFiles: false,
            processingImage: false,
            isLoader: true,
            isLoaderCrop: false,
            uploadPhotosPressDisabled: false,
            tabType: 'RNCamera',
            albums: [],
            photos: [],
            cameraRollType: null,
            pictures: [],
            slide: new Animated.Value(Dimensions.get('window').height),
            takeMorePhotos: false,
            alertMoreThanFive: false,
            recommendedAlert: false,
            fadeAnimRecoAlert: new Animated.Value(0),
            fadeAnim: new Animated.Value(0),
            refreshing: false,
            endCursor: false,
            loadingMore: false,
            containerSelectedPhotos: [],
            alertMoreThanThirty: false,
            fadeAnimThirty: new Animated.Value(0),
            refreshingPhotos: false,
            photosSelected: [],
            photosSelectedGroup: [],
            idxEditPhotos: 0,
            modalAlert: {
                visible: false,
                children: {
                    header: null,
                    body: null,
                    footer: null,
                },
                styleWrap: null,
            },
            imageWidth: Dimensions.get('window').width,
            imageHeight: Dimensions.get('window').height,
            initialImage: null,
            initialImageBase64: null,
            rectangleCoordinates: {
                topLeft: {x: 0, y: 0},
                topRight: {x: 0, y: 0},
                bottomRight: {x: 0, y: 0},
                bottomLeft: {x: 0, y: 0},
            },
        }


        // Image.getSize(data.uri, (width, height) => {
        //     console.log(width, height)
        // })
    }

    componentDidMount() {
        this.slide()
    }

    componentWillUnmount() {
        this._unmounted = true;
        if (this._raf) {
            cancelAnimationFrame(this._raf);
            this._raf = null;
        }
    }

    updateImage = (imageUri, takeMorePictureFromCrop) => {
        if (!imageUri) return;

        const uri = imageUri.startsWith('file://') ? imageUri : `file://${imageUri}`;
        const pictures = [...this.state.pictures];
        if (pictures.length > 0) {
            pictures[pictures.length - 1].uri = uri;
        } else {
            pictures.push({uri, check: true});
        }

        this.setState(
            {
                pictures,
                editPicture: false,
            },
            () => {
                if (takeMorePictureFromCrop) {
                    this.takeMorePictureFromCrop();
                } else {
                    this.goToEditPhotosScreen();
                }
            }
        );
    };

    getApiLevel = () => {
        return typeof Platform.constants?.Version === 'number'
            ? Platform.constants.Version
            : 0;
    };

    pickImagesAndroid = async (max = 30) => {
        if (Platform.OS !== 'android') return [];

        const apiLevel = this.getApiLevel();
        try {
            let uris = [];

            if (apiLevel >= 33) {
                uris = await PhotoPickerModule.pickMultiple(Math.min(max, 30));
            } else {
                uris = await PhotoPickerModule.pickMultipleLegacy(Math.min(max, 30));
            }

            try {
                uris = await PhotoPickerModule.copyToCache(uris);
            } catch (e) {
                console.log('copyToCache failed, fallback to original URIs', e);
            }

            return uris.map(u => ({uri: u}));

        } catch (e) {
            console.log('pickImagesSmart error:', e);
            return [];
        }
    }

    copyContentUriToCache = async (contentUri) => {
        const dest = `${RNFS.CachesDirectoryPath}/picked_${Date.now()}_${Math.floor(Math.random() * 1e6)}.jpg`;
        try {
            await RNFS.copyFile(contentUri, dest);
            return 'file://' + dest;
        } catch (e) {

        }
    };

    ensureFileUri = async (u) => {
        if (!u) return u;
        if (u.startsWith('content://')) return this.copyContentUriToCache(u);
        return toFileUri(u);
    };
    openAndroidPhotoPicker = async () => {
        try {
            const picked = await this.pickImagesAndroid(30);
            if (!picked.length) return;
            if (this._unmounted) return;
            const normalized = await Promise.all(
                picked.map(async p => {
                    const fileUri = await this.ensureFileUri(p.uri);
                    const filename = fileUri.split('/').pop() || 'picked.jpg';
                    return {uri: fileUri, filename};
                })
            );
            this.setState({
                containerSelectedPhotos: normalized.map(n => ({
                    uri: n.uri,
                    group_name: undefined,
                    filename: n.filename,
                })),
                tabType: 'EditPhotos',
                photosSelected: normalized.map(n => ({
                    type: 'image/jpeg',
                    uri: n.uri,
                    name: n.filename,
                    srcFromFolders: true,
                })),
                idxEditPhotos: 0,
            });
        } catch (e) {
            console.log('PhotoPicker error:', e);
        }
    }

    closeCrop = () => {
        this.setState({editPicture: false}, () => {
            requestAnimationFrame(() => {
                if (this._unmounted) return;
                this.setState({showCamera: true}); // תחזיר את המצלמה לאחר ה־overlay
            });
        });
    }

    requestCameraPermission = async () => {
        try {
            USER_SCREENS.shouldHandleBackground = false
            const newCameraPermission = await Camera.requestCameraPermission();
            if (newCameraPermission === 'granted') {
                console.log('You got Permissions to use in Camera');

                USER_SCREENS.shouldHandleBackground = false
                this.setState({
                    hasPermissionsCamera: true,
                }, () => {
                    this.setTab(this.state.tabType)();
                });

            } else {
                console.log('Camera permission denied');
                this.setState({
                    hasPermissionsCamera: false,
                })
                USER_SCREENS.shouldHandleBackground = true
            }
        } catch (err) {
            console.warn(err);
            this.setState({
                hasPermissionsCamera: false,
            })
            USER_SCREENS.shouldHandleBackground = true
        }
    };

    getCameraDeviceState = async () => {
        try {
            const devices = Camera.getAvailableCameraDevices();
            const device = getCameraDevice(devices, 'back');
            if (!device) return;

            const MAX_W = 3000;
            const pickCapped = (d) => {
                const formats = (d.formats || []).filter(f => f.photoWidth && f.photoHeight);
                const withinCap = formats
                    .filter(f => f.photoWidth <= MAX_W || f.photoHeight <= MAX_W);
                const ranked = (withinCap.length ? withinCap : formats)
                    .sort((a, b) => (b.photoWidth * b.photoHeight) - (a.photoWidth * b.photoHeight));
                return ranked[0] || null;
            };

            const format = pickCapped(device);
            const neutralZoom = device.neutralZoom ?? device.minZoom ?? 0;

            this.setState({
                cameraDevice: device,
                format,
                zoom: neutralZoom,
            });
        } catch (e) {
            console.error('Error getting camera device:', e);
        }
    };

    pickBestPhotoFormat(device) {
        const formats = Array.isArray(device.formats) ? device.formats : [];
        const ranked = formats
            .filter(f => f.photoWidth && f.photoHeight)
            .sort(
                (a, b) =>
                    b.photoWidth * b.photoHeight - a.photoWidth * a.photoHeight
            );
        if (!ranked.length) {
            const rankedVideo = formats
                .filter(f => f.videoWidth && f.videoHeight)
                .sort(
                    (a, b) =>
                        b.videoWidth * b.videoHeight - a.videoWidth * a.videoHeight
                );
            return rankedVideo[0] ?? null;
        }
        return ranked[0];
    }

    getPhotoAspectRatio(format) {
        if (format?.photoWidth && format?.photoHeight) {
            return format.photoWidth / format.photoHeight;
        }
        if (format?.videoWidth && format?.videoHeight) {
            return format.videoWidth / format.videoHeight;
        }
        return 4 / 3;
    }

    closeCropAndreturnToCamera = () => {
        this.setState({editPicture: false}, () => {
            requestAnimationFrame(() => {
                if (this._unmounted) return;
                this.setState({showCamera: true}); // תחזיר את המצלמה לאחר ה־overlay
                this.returnToCamera();
            });
        });
    }


    takePicture = async () => {
        if (this.state.takingPhoto || !this.camera) return;

        this.setState({takingPhoto: true});

        const pictures = this.state.pictures.slice();

        if (pictures.length >= 30) {
            if (!this.state.alertMoreThanFive) {
                const {
                    fadeAnim,
                } = this.state
                return Animated.timing(
                    fadeAnim,
                    {
                        toValue: 1,
                        duration: 600,
                        useNativeDriver: false,
                    },
                ).start(() => {
                    this.setState({
                        alertMoreThanFive: true,
                    }, () => {
                        setTimeout(() => {
                            Animated.timing(
                                fadeAnim,
                                {
                                    toValue: 0,
                                    duration: 300,
                                    useNativeDriver: false,
                                },
                            ).start(() => {
                                this.setState({
                                    alertMoreThanFive: false,
                                })
                            })
                        }, 3000)
                    })
                })
            }
            return
        }
        this.setState({
            isLoaderCrop: true,
        })
        const started = Date.now();
        let data;
        if (IS_IOS) {
            const photo = await this.camera.takePhoto({
                flash: 'off',
                enableShutterSound: false,
                skipMetadata: true,
            });
            if (this._unmounted) return;
            const MAX_DIM = 4000;
            const JPEG_QUALITY = 98;
            const {width, height} = photo;
            const ratio = width > height ? MAX_DIM / width : MAX_DIM / height;
            const targetW = Math.min(width, Math.round(width * ratio));
            const targetH = Math.min(height, Math.round(height * ratio));

            const rotated = await ImageResizer.createResizedImage(
                `file://${photo.path}`,
                targetW,
                targetH,
                'JPEG',
                JPEG_QUALITY,
            );
            if (this._unmounted) return;

            data = {
                uri: toFileUri(rotated.uri),
                path: stripFileScheme(rotated.path || rotated.uri || ''),
                width: rotated.width ?? photo.width,
                height: rotated.height ?? photo.height,
            };
        } else {
            const photo = await this.camera.takePhoto({
                flash: 'off',
                enableShutterSound: false,
                skipMetadata: true
            });
            if (this._unmounted) return;

            // console.log('photo::', photo)
            try {
                if (photo.height < photo.width) {
                    const MAX_DIM = 2200;
                    const JPEG_QUALITY = 92;
                    const {width, height} = photo;
                    const ratio = width > height ? MAX_DIM / width : MAX_DIM / height;
                    const targetW = Math.min(width, Math.round(width * ratio));
                    const targetH = Math.min(height, Math.round(height * ratio));

                    const res = await ImageResizer.createResizedImage(
                        `file://${photo.path}`,
                        targetW,
                        targetH,
                        'JPEG',
                        JPEG_QUALITY,
                        0,
                        undefined,
                        false,
                        {mode: 'contain', onlyScaleDown: false}
                    );
                    if (this._unmounted) return;

                    data = {
                        ...photo,
                        uri: toFileUri(res.uri),
                        path: stripFileScheme(res.path || res.uri || ''),
                        width: res.width,
                        height: res.height,
                    };
                } else {
                    data = {
                        ...photo,
                        uri: toFileUri(`file://${photo.path}`),
                    };
                }
            } catch (e) {
                console.warn('Resize error:', e);
            }
        }

        const elapsed = Date.now() - started;
        console.log((elapsed / 1000) + 'ms');
        console.log(data)
        pictures.push({
            uri: data.uri,
            check: true,
        })
        const imageWidth = data.width;
        const imageHeight = data.height;
        const {width: winW, height: winH} = Dimensions.get('window');
        // const dispW = winW;
        // let dispH = Math.round(dispW * (imageHeight / imageWidth));
        // const maxH = winH - 16 * 2;
        // if (dispH > maxH) {
        //     const scale = maxH / imageHeight;
        //     dispH = Math.round(imageHeight * scale);
        // }


        this.setState({
            takingPhoto: false,
            editPicture: true,
            isLoaderCrop: false,
            takeMorePhotos: false,
            pictures,
            imageWidth: data.width,
            imageHeight: data.height,
            initialImage: data.uri,
            rectangleCoordinates: {
                // topLeft: {x: 50, y: 50},
                // topRight: {x: dispW - 50, y: 50},
                // bottomRight: {x: dispW - 50, y: dispH - 50},
                // bottomLeft: {x: 50, y: dispH - 50},
                topLeft: {x: 50, y: 50},
                topRight: {x: winW - 50, y: 50},
                bottomRight: {x: winW - 50, y: imageHeight - 50},
                bottomLeft: {x: 50, y: imageHeight - 50},
            },
        });

    }

    takeMorePicture = () => {
        this.setState({
            takeMorePhotos: true,
        })
    }


    takeMorePictureFromCrop = () => {
        this.setState({
            editPicture: false,
            takeMorePhotos: true,
        }, () => {
            requestAnimationFrame(() => {
                if (this._unmounted) return;
                this.setState({showCamera: true}); // תחזיר את המצלמה לאחר ה־overlay
            });
        });
    }

    getPhotos = (album, isRefresh) => () => {
        const {
            endCursor,
            photos,
        } = this.state

        this.setState({
            refreshingPhotos: true,
            refreshing: true,
            cameraRollType: album,
        })

        const baseParams = {
            first: 20,
            assetType: 'Photos',
            mimeTypes: [
                'image/jpeg',
                'image/jpg',
                'image/png',
                'image/heif',
                'image/heic',
                'image/heif-sequence',
                'image/heic-sequence',
            ],
        };
        const params = album.title === 'כל התמונות'
            ? baseParams
            : {
                ...baseParams,
                groupTypes: 'Album',
                groupName: album.title,
            };

        if (endCursor && !isRefresh) {
            params.after = endCursor
        }
        CameraRoll.getPhotos(params)
            .then(async (r) => {
                console.log('getPhotos---', r);

                const allThePhotos =
                    (params.after && photos.length > 0)
                        ? JSON.parse(JSON.stringify(photos)).concat(r.edges)
                        : r.edges;

                // console.log('Photos before normalize---', allThePhotos);

                const normalizedPhotos = await this.normalizeIosPhotoUris(allThePhotos);

                console.log('Photos after normalize---', normalizedPhotos);

                this.setState({
                    refreshing: false,
                    photos: normalizedPhotos,
                    endCursor: r.page_info.has_next_page ? r.page_info.end_cursor : false,
                    loadingMore: false,
                }, () => {
                    setTimeout(() => {
                        this.setState({
                            refreshingPhotos: false,
                        });
                    }, 10);
                });

            })
            .catch((err) => {
                console.log(err)
            })
    }

    normalizeIosPhotoUris = async (edges) => {
        if (Platform.OS !== 'ios') {
            return edges;
        }

        const mapped = await Promise.all(
            edges.map(async (edge) => {
                const uri = edge?.node?.image?.uri;
                if (!uri || !uri.startsWith('ph://')) {
                    return edge;
                }

                try {
                    const photoData = await CameraRoll.iosGetImageDataById(uri);
                    const filepath = photoData?.node?.image?.filepath;

                    if (!filepath) {
                        return edge;
                    }

                    return {
                        ...edge,
                        node: {
                            ...edge.node,
                            image: {
                                ...edge.node.image,
                                uri: filepath,
                                filepath,
                            },
                        },
                    };
                } catch (e) {
                    console.warn('iosGetImageDataById failed for', uri, e);
                    return edge;
                }
            }),
        );

        return mapped;
    };

    getAlbums = async () => {
        USER_SCREENS.shouldHandleBackground = false
        if (IS_IOS) {
            this.setState({
                refreshingPhotos: true,
            })
            USER_SCREENS.shouldHandleBackground = true
            CameraRoll.getAlbums({
                assetType: 'Photos',
            })
                .then(r => {
                    console.log('getAlbums---', r)
                    r.unshift({
                        count: null,
                        title: 'כל התמונות',
                    })
                    this.setState({
                        refreshing: false,
                        photos: [],
                        endCursor: false,
                        loadingMore: false,
                        albums: r,
                    }, () => {
                        setTimeout(() => {
                            this.setState({
                                refreshingPhotos: false,
                            })
                        }, 10)
                    })
                })
                .catch((err) => {
                    console.log(err)
                })
        } else {
            USER_SCREENS.shouldHandleBackground = true
            this.setState({
                showCamera: false,
            }, () => {
                setTimeout(() => {
                    this.openAndroidPhotoPicker();
                }, 10)
            })

        }
    }

    setTab = (tabType) => async () => {
        const goingToCamera = tabType === 'RNCamera';
        this.setState({
            tabType,
            isLoader: true,
            loadingMore: false,
            cameraRollType: null,
            containerSelectedPhotos: [],
            showCamera: goingToCamera
        }, async () => {
            if (goingToCamera) {
                const perm = await Camera.requestCameraPermission();
                if (perm === 'granted') {
                    await this.getCameraDeviceState();
                    this.setState({hasPermissionsCamera: true});
                } else {
                    this.setState({hasPermissionsCamera: false, showCamera: false});
                }
            }
            if (tabType === 'CameraRoll') {
                if (Platform.OS === 'android') {
                    await this.openAndroidPhotoPicker();
                    this.setState({isLoader: false});
                } else {
                    await this.getAlbums();
                    setTimeout(() => this.setState({isLoader: false}), 300);
                }
            }
        });
    }

    slide = () => {
        Animated.timing(this.state.slide, {
            toValue: 0,
            duration: 200,
            useNativeDriver: false,
        }).start(() => {
            // this.setState({
            //     editPicture: true,
            //     isLoaderCrop: false,
            //     takeMorePhotos: false,
            //     pictures: [
            //         {
            //             uri: 'file:///Users/ido/Library/Developer/CoreSimulator/Devices/D63A511F-F972-4EB3-8C5D-5BB5AA984A45/data/Media/DCIM/100APPLE/IMG_0007.JPG',
            //             check: true,
            //         },
            //     ],
            //     imageWidth: 6048,
            //     imageHeight: 8064,
            //     initialImage: 'file:///Users/ido/Library/Developer/CoreSimulator/Devices/D63A511F-F972-4EB3-8C5D-5BB5AA984A45/data/Media/DCIM/100APPLE/IMG_0007.JPG',
            //     initialImageBase64: 'file:///Users/ido/Library/Developer/CoreSimulator/Devices/D63A511F-F972-4EB3-8C5D-5BB5AA984A45/data/Media/DCIM/100APPLE/IMG_0007.JPG',
            //     rectangleCoordinates: {
            //         topLeft: {x: 50, y: 50},
            //         topRight: {x: Dimensions.get('window').width - 50, y: 50},
            //         bottomRight: {x: Dimensions.get('window').width - 50, y: 1440},
            //         bottomLeft: {x: 50, y: 1440},
            //     },
            // });
            const {
                fadeAnimRecoAlert,
            } = this.state
            return Animated.timing(
                fadeAnimRecoAlert,
                {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: false,
                },
            ).start(() => {
                this.setState({
                    recommendedAlert: true,
                }, () => {
                    setTimeout(() => {
                        Animated.timing(
                            fadeAnimRecoAlert,
                            {
                                toValue: 0,
                                duration: 300,
                                useNativeDriver: false,
                            },
                        ).start(() => {
                            this.setState({
                                recommendedAlert: false,
                            })
                        })
                    }, 3000)
                })
            })
        })
        this.requestCameraPermission();
    }
    slideClose = () => {
        this.setState({showCamera: false}, () => {
            Animated.timing(this.state.slide, {
                toValue: Dimensions.get('window').height,
                duration: 200,
                useNativeDriver: false,
            }).start(() => this.props.closeCameraAndCameraRoll());
        });
    }

    share = () => {
        // RNFetchBlob.fs.readFile(uri, 'base64')
        //   .then((data) => {
        //     let url = `data:image/jpg;base64,${data}`
        //   })
    }

    returnToCamera = () => {
        this.requestCameraPermission();
        this.setState({
            pictures: [],
            takeMorePhotos: false,
        })
    }

    checkPhoto = (idx) => () => {
        const pictures = this.state.pictures.slice();
        pictures[idx].check = !pictures[idx].check
        this.setState({
            pictures,
        })
    }

    renderAlbum = ({item, index}) => {
        return (
            <TouchableOpacity
                key={index}
                onPress={this.getPhotos(item)}
                style={styles.rowAlbum}>
                <View style={__inlineStyles.s1m5z52q}>
                    <Text style={{
                        color: '#022258',
                        fontSize: sp(17),
                        fontFamily: fonts.regular,
                    }}> {item.title} </Text>

                    {item.count && (
                        <Text style={{
                            color: '#022258',
                            fontSize: sp(15),
                            fontFamily: fonts.light,
                        }}> ({item.count}) </Text>
                    )}
                </View>

                <Icon
                    iconStyle={{
                        marginLeft: -7,
                    }}
                    name="chevron-thin-left"
                    type="entypo"
                    size={24}
                    color={'#022258'}
                />
            </TouchableOpacity>
        )
    }

    renderPhotos = ({item, index}) => {
        if (item.empty === true) {
            return <View style={[styles.photo, styles.itemInvisible]}/>
        }

        const {
            containerSelectedPhotos,
        } = this.state
        let idx = -1
        if (containerSelectedPhotos.length) {
            idx = containerSelectedPhotos.findIndex(
                it => it.uri === item.node.image.uri)
        }
        return (
            <TouchableOpacity
                key={index}
                onPress={this.addPhotoToContainer(item.node)}
                style={[styles.photo, {height: Dimensions.get('window').width / 3}]}>

                <View style={{
                    width: 85,
                    height: 90,
                    position: 'relative',
                }}>
                    <View style={{
                        width: 15.5,
                        height: 15.5,
                        borderRadius: 7.75,
                        borderColor: 'white',
                        borderWidth: 1,
                        backgroundColor: 'transparent',
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        zIndex: 999,
                    }}>
                        <View style={{
                            width: 14,
                            height: 14,
                            backgroundColor: (idx !== -1) ? '#022258' : 'white',
                            borderRadius: 7,
                            opacity: (idx !== -1) ? 1 : 0.4,
                        }}>
                            {(idx !== -1) && (
                                <Text style={{
                                    fontSize: sp(10.5),
                                    color: '#ffffff',
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                }}>{idx + 1}</Text>
                            )}
                        </View>
                    </View>

                    <FastImage
                        resizeMode={FastImage.resizeMode.cover}
                        style={{
                            width: 85,
                            height: 90,
                        }}
                        source={{
                            priority: FastImage.priority.normal,
                            uri: item.node.image.uri,
                        }}
                    />
                </View>
            </TouchableOpacity>
        )
    }

    addPhotoToContainer = (node) => () => {
        const {
            containerSelectedPhotos,
        } = this.state
        const containerSelectedPhotosSrc = containerSelectedPhotos.slice();
        if (containerSelectedPhotosSrc.length) {
            const idx = containerSelectedPhotosSrc.findIndex(it => it.uri === node.image.uri)
            if (idx === -1) {
                if (containerSelectedPhotosSrc.length <= 29) {
                    containerSelectedPhotosSrc.push({
                        uri: node.image.uri,
                        group_name: node.group_name,
                        filename: node.image.filename,
                    })
                    this.setState({
                        containerSelectedPhotos: containerSelectedPhotosSrc,
                    })
                } else {
                    if (!this.state.alertMoreThanThirty) {
                        const {
                            fadeAnimThirty,
                        } = this.state
                        return Animated.timing(
                            fadeAnimThirty,
                            {
                                toValue: 1,
                                duration: 600,
                                useNativeDriver: true,
                            },
                        ).start(() => {
                            this.setState({
                                alertMoreThanThirty: true,
                            }, () => {
                                setTimeout(() => {
                                    Animated.timing(
                                        fadeAnimThirty,
                                        {
                                            toValue: 0,
                                            duration: 300,
                                            useNativeDriver: true,
                                        },
                                    ).start(() => {
                                        this.setState({
                                            alertMoreThanThirty: false,
                                        })
                                    })
                                }, 3000)
                            })
                        })
                    }
                }
            } else {
                containerSelectedPhotosSrc.splice(idx, 1)
                this.setState({
                    containerSelectedPhotos: containerSelectedPhotosSrc,
                })
            }
        } else {
            containerSelectedPhotosSrc.push({
                uri: node.image.uri,
                group_name: node.group_name,
                filename: node.image.filename,
            })
            this.setState({
                containerSelectedPhotos: containerSelectedPhotosSrc,
            })
        }
    }

    backToAlbums = () => {
        this.setState({
            photos: [],
            refreshing: true,
            loadingMore: false,
            cameraRollType: null,
            endCursor: false,
        }, () => {
            setTimeout(() => {
                this.setState({
                    refreshing: false,
                })
            }, 10)
        })
    }

    _onRefresh = () => {
        const {tabType, cameraRollType} = this.state
        this.setState({refreshing: true})
        if (tabType === 'CameraRoll') {
            if (cameraRollType === null) {
                this.getAlbums().then(() => {
                })
            } else {
                this.getPhotos(cameraRollType, true)()
            }
        }
    }

    renderSeparatorView = () => {
        return (
            <View style={__inlineStyles.s117aguz}/>
        )
    }

    formatRow = (dataArr, numColumns) => {
        const data = dataArr.slice();
        const numberOfFullRows = Math.floor(data.length / numColumns)
        let numberOfElementsLastRow = data.length - (numberOfFullRows * numColumns)
        while (numberOfElementsLastRow !== numColumns && numberOfElementsLastRow !== 0) {
            data.push({
                key: `blank-${numberOfElementsLastRow}`,
                empty: true,
            })
            numberOfElementsLastRow++
        }
        return data
    }

    cleanContainerSelectedPhotos = () => {
        this.setState({
            containerSelectedPhotos: [],
        })
    }

    goToEditPhotosScreen = () => {
        const {containerSelectedPhotos, pictures, tabType} = this.state
        const list = tabType === 'RNCamera' ? pictures : containerSelectedPhotos
        const photosSelected = list.map(item => {
            let filename
            if (tabType === 'RNCamera') {
                filename = !IS_IOS ? item.uri : item.uri.replace('file://', '')
                if (item.uri.includes('/')) {
                    const path = item.uri.split('/')
                    filename = path[path.length - 1]
                }
            } else {
                if (item.filename) {
                    filename = item.filename
                } else {
                    filename = item.uri.replace('file://', '')
                    if (item.uri.includes('/')) {
                        const path = item.uri.split('/')
                        filename = path[path.length - 1]
                    }
                }
            }

            return {
                type: 'image/jpeg',
                uri: item.uri,
                name: filename,
                srcFromFolders: true, //tabType === 'CameraRoll'
            }
        })
        this.setState({
            tabType: 'EditPhotos',
            photosSelected,
            idxEditPhotos: 0,
        }, () => {

        })
    }

    selectPhoto = (idx) => () => {
        this.setState({
            idxEditPhotos: idx,
        })
    }

    uploadPhotos = () => {
        console.log('uploadPhotos')
        const {uploadPhotos} = this.props
        const {photosSelected, uploadPhotosPressDisabled} = this.state
        if (!uploadPhotosPressDisabled) {
            this.setState({
                uploadPhotosPressDisabled: true,
            })
            console.log(photosSelected)
            uploadPhotos(photosSelected)
        }
    }

    closeAlertModal = () => {
        const modalAlert = Object.assign({}, this.state.modalAlert)
        modalAlert.visible = false
        modalAlert.children = {
            header: null,
            body: null,
            footer: null,
        }
        modalAlert.styleWrap = null
        this.setState({
            modalAlert,
        })
    }

    closeCameraModal = () => {
        const {containerSelectedPhotos, pictures, photosSelected, tabType} = this.state
        let photosSelectedLength = 0
        if (tabType === 'RNCamera') {
            photosSelectedLength = pictures.filter(it => it.check).length > 0
        } else if (tabType === 'CameraRoll') {
            photosSelectedLength = containerSelectedPhotos.length > 0
        } else if (tabType === 'EditPhotos') {
            photosSelectedLength = photosSelected.length > 0
        }
        if (photosSelectedLength) {
            const modalAlert = Object.assign({}, this.state.modalAlert)
            modalAlert.visible = true
            modalAlert.children = {
                header: (<View style={__inlineStyles.span3s8}>
                    <Text style={{
                        paddingHorizontal: 20,
                        paddingTop: 10,
                        color: '#022258',
                        fontSize: sp(18),
                        fontFamily: fonts.semiBold,
                        textAlign: 'center',
                    }}>{'לתשומת ליבך'}</Text>
                </View>),
                body: (<Text style={{
                    paddingHorizontal: 20,
                    color: '#022258',
                    fontSize: sp(18),
                    fontFamily: fonts.semiBold,
                    textAlign: 'right',
                }}>{'יציאה תמחק את כל התמונות שבחרת,\n' +
                    'האם לצאת?'}</Text>),
                footer: (
                    <View style={__inlineStyles.s175kdxd}>
                        <TouchableOpacity
                            onPress={this.closeAlertModal}
                            style={__inlineStyles.s1y5xs49}>
                            <Text style={{
                                color: '#038ed6',
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                            }}>
                                {'ביטול'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={this.slideClose}
                            style={__inlineStyles.s1y5xs49}>
                            <Text style={{
                                color: '#038ed6',
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                            }}>
                                {'אישור'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                ),
            }
            modalAlert.styleWrap = {
                backgroundColor: 'white',
                borderRadius: 8,
                position: 'absolute',
                top: 127,
                right: '50%',
                marginRight: -160,
                height: 174.5,
                width: 320,
                flexDirection: 'column',
            }
            this.setState({
                modalAlert,
            })
        } else {
            this.slideClose()
        }
    }

    removePhotoFromSelectedPhotos = () => {
        const {photosSelected, idxEditPhotos} = this.state
        const photosSelectedSave = photosSelected.slice();
        photosSelectedSave.splice(idxEditPhotos, 1)
        if (photosSelectedSave.length) {
            this.setState({
                photosSelected: photosSelectedSave,
                idxEditPhotos: 0,
            })
        } else {
            this.slideClose()
        }
    }

    containerTouched = () => {
        if (this.state.alertMoreThanFive) {
            const {
                fadeAnim,
            } = this.state
            Animated.timing(
                fadeAnim,
                {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true,
                },
            ).start(() => {
                this.setState({
                    alertMoreThanFive: false,
                })
            })
        }
        if (this.state.alertMoreThanThirty) {
            const {
                fadeAnimThirty,
            } = this.state
            Animated.timing(
                fadeAnimThirty,
                {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true,
                },
            ).start(() => {
                this.setState({
                    alertMoreThanThirty: false,
                })
            })
        }
        console.log('containerTouched')
    }

    renderPhotosForMerge = ({item, index}) => {
        if (item.empty === true) {
            return <View style={[styles.photo, styles.itemInvisible]}/>
        }

        const {
            photosSelectedGroup,
        } = this.state
        let idx = -1
        if (photosSelectedGroup.length) {
            idx = photosSelectedGroup.findIndex(it => it.uri === item.uri)
        }
        return (
            <TouchableOpacity
                key={index}
                onPress={this.addPhotoToContainerForMerge(item)}
                style={[styles.photo, {height: Dimensions.get('window').width / 3}]}>

                <View style={__inlineStyles.sxe145g}>
                    <View style={__inlineStyles.sgopqbg}>
                        <View style={{
                            width: 14,
                            height: 14,
                            backgroundColor: (idx !== -1) ? '#022258' : 'white',
                            borderRadius: 7,
                            opacity: (idx !== -1) ? 1 : 0.4,
                        }}>
                            {(idx !== -1) && (
                                <Text style={{
                                    fontSize: sp(10.5),
                                    color: '#ffffff',
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                }}>{idx + 1}</Text>
                            )}
                        </View>
                    </View>
                    <FastImage
                        resizeMode="cover"
                        style={{
                            width: 85,
                            height: 90,
                        }}
                        source={{
                            priority: FastImage.priority.normal,
                            uri: item.uri
                        }}
                    />
                </View>
            </TouchableOpacity>
        )
    }

    addPhotoToContainerForMerge = (node) => () => {
        const {
            photosSelectedGroup,
        } = this.state
        const containerSelectedPhotosSrc = photosSelectedGroup.slice();
        if (containerSelectedPhotosSrc.length) {
            const idx = containerSelectedPhotosSrc.findIndex(it => it.uri === node.uri)
            if (idx === -1) {
                containerSelectedPhotosSrc.push(node)
                this.setState({
                    photosSelectedGroup: containerSelectedPhotosSrc,
                })
            } else {
                containerSelectedPhotosSrc.splice(idx, 1)
                this.setState({
                    photosSelectedGroup: containerSelectedPhotosSrc,
                })
            }
        } else {
            containerSelectedPhotosSrc.push(node)
            this.setState({
                photosSelectedGroup: containerSelectedPhotosSrc,
            })
        }
    }

    backToEditPhotos = () => {
        this.setState({
            openModalMergeFiles: false,
            openModalEditFiles: false,
            photosSelectedGroup: [],
        })
    }

    openModalMergeFiles = () => {
        this.setState({
            openModalMergeFiles: true,
        })
    }

    openModalEditFiles = () => {
        this.setState({
            photosSelectedGroup: this.state.photosSelected[this.state.idxEditPhotos].mergeFiles.slice(),
            openModalEditFiles: true,
        })
    }

    mergeFilesFromGroup = () => {
        const {
            photosSelectedGroup,
            photosSelected,
        } = this.state
        const containerSelectedPhotosSrc = photosSelectedGroup.slice();
        const photosSelectedSrc = photosSelected.slice();
        const cleanSelectedFiles = photosSelectedSrc.filter(item => !containerSelectedPhotosSrc.some(file => file.uri === item.uri));
        cleanSelectedFiles.unshift({
            mergeFiles: containerSelectedPhotosSrc,
        })
        this.setState({
            openModalMergeFiles: false,
            photosSelected: cleanSelectedFiles,
            photosSelectedGroup: [],
        })
    }

    splitFilesFromGroup = () => {
        const {
            photosSelectedGroup,
            photosSelected,
            idxEditPhotos,
        } = this.state

        const photosSelectedSave = photosSelected.slice();
        const photosSelectedMergeFiles = photosSelectedSave[idxEditPhotos].mergeFiles.slice();
        const containerSelectedPhotosSrc = photosSelectedGroup.slice();


        const cleanSelectedFiles = photosSelectedMergeFiles.filter(item => !containerSelectedPhotosSrc.some(file => file.uri === item.uri));
        // const filesToAddBackToContainer = photosSelectedMergeFiles.filter(item => !cleanSelectedFiles.some(file => file.uri === item.uri));

        if (containerSelectedPhotosSrc.length > 1) {
            photosSelectedSave[idxEditPhotos].mergeFiles = containerSelectedPhotosSrc;
        } else {
            photosSelectedSave.splice(idxEditPhotos, 1)
        }
        const allFiles = photosSelectedSave.concat(containerSelectedPhotosSrc.length > 1 ? cleanSelectedFiles : photosSelectedMergeFiles)
        if (allFiles.length) {
            this.setState({
                openModalEditFiles: false,
                openModalMergeFiles: false,
                photosSelected: allFiles,
                idxEditPhotos: 0,
            })
        } else {
            this.slideClose()
        }
    }

    getHeightOfWidthByRatio(ratio) {
        const screenWidth = Math.round(Dimensions.get('window').width);
        console.log('width ', screenWidth);
        let [ratioWidth, ratioHeight] = ratio.split(':');

        let ratioCoefient = Number(ratioWidth) / Number(ratioHeight);
        console.log('coeficient ', ratioCoefient);
        console.log('height: ', Math.round(screenWidth / ratioCoefient));
        return Math.round(screenWidth / ratioCoefient);
    }

    onCameraInitialized = () => this.setState({cameraReady: true});
    onCameraError = (e) => {
        console.log('Camera error:', e);
        this.setState({cameraReady: false});
    };

    render() {
        const {
            tabType,
            photos,
            albums,
            cameraRollType,
            pictures,
            cameraId,
            isLessMemory,
            slide,
            takeMorePhotos,
            alertMoreThanFive,
            recommendedAlert,
            fadeAnimRecoAlert,
            fadeAnim,
            refreshing,
            endCursor,
            alertMoreThanThirty,
            fadeAnimThirty,
            containerSelectedPhotos,
            refreshingPhotos,
            photosSelected,
            idxEditPhotos,
            modalAlert,
            uploadPhotosPressDisabled,
            isLoader,
            openModalMergeFiles,
            openModalEditFiles,
            editPicture,
            isLoaderCrop,
            cameraReady
        } = this.state
        let picturesCheck = 0
        if (tabType === 'RNCamera' && (pictures.length > 1 ||
            (pictures.length === 1 && takeMorePhotos === true))) {
            picturesCheck = pictures.filter(it => it.check).length
        }
        return (
            <Animated.View
                onStartShouldSetResponder={editPicture === false ? this.containerTouched : null}
                style={[
                    styles.container, {
                        transform: [
                            {
                                translateY: slide,
                            },
                        ],
                    }]}>
                <SafeAreaView
                    edges={['bottom']}
                    style={__inlineStyles.s1b2xt82}>
                    {tabType === 'RNCamera' && editPicture === false && (
                        <Fragment>
                            <TouchableOpacity
                                hitSlop={{
                                    top: 10,
                                    bottom: 10,
                                    left: 10,
                                    right: 10,
                                }}
                                onPress={(tabType === 'RNCamera' && (pictures.length === 1) &&
                                    (takeMorePhotos === false))
                                    ? this.returnToCamera
                                    : this.closeCameraModal}
                                style={styles.closeCameraAndCameraRoll}>

                                {(tabType === 'RNCamera' && (pictures.length === 1) &&
                                    (takeMorePhotos === false)) ? (
                                    <Image
                                        style={[
                                            {
                                                alignSelf: 'center',
                                                resizeMode: 'contain',
                                                width: 11.5,
                                                height: 20,
                                            }]}
                                        source={require('../../../../../assets/returnToCamera.png')}
                                    />
                                ) : (
                                    <Image
                                        style={[
                                            {
                                                alignSelf: 'center',
                                                resizeMode: 'contain',
                                                width: 17,
                                                height: 17,
                                            }]}
                                        source={require('../../../../../assets/closeCameraModal.png')}
                                    />
                                )}
                            </TouchableOpacity>


                            {this.state.showCamera && this.state.cameraDevice && (pictures.length === 0 || pictures.length > 1 ||
                                (pictures.length === 1 && (takeMorePhotos === true))) && (
                                <View style={{
                                    flex: 1,
                                    flexDirection: 'column',
                                    position: 'relative'
                                }}>

                                    <Camera
                                        ref={ref => {
                                            this.camera = ref
                                        }}
                                        androidPreviewViewType="texture-view"
                                        style={[StyleSheet.absoluteFill, __inlineStyles.s9l0el0]}
                                        device={this.state.cameraDevice}
                                        isActive={this.state.showCamera && cameraReady}
                                        photo={true}
                                        video={false}
                                        audio={false}
                                        outputOrientation="preview"
                                        torch="off"
                                        onInitialized={this.onCameraInitialized}
                                        onError={this.onCameraError}
                                        photoQualityBalance="balanced"
                                        format={this.state.format}
                                        photoHdr={Boolean(this.state.format?.supportsPhotoHdr)}
                                        skipMetadata={true}
                                    />
                                    {!cameraReady && (
                                        <View style={[StyleSheet.absoluteFill, styles.center]}>
                                            <ActivityIndicator color="#999999"/>
                                        </View>
                                    )}

                                    {cameraReady && (
                                        <Fragment>
                                            {recommendedAlert && (
                                                <View style={__inlineStyles.s1p4wv8b} pointerEvents="none">
                                                    <Animated.View style={{
                                                        opacity: fadeAnimRecoAlert,
                                                        flexDirection: 'row-reverse',
                                                        justifyContent: 'center',
                                                        alignContent: 'center',
                                                        alignItems: 'center',
                                                        height: 40,
                                                        width: 261.5,
                                                        zIndex: 99,
                                                        backgroundColor: '#022258',
                                                        borderRadius: 20,
                                                    }}>
                                                        <Text style={{
                                                            alignSelf: 'center',
                                                            color: '#ffffff',
                                                            fontSize: sp(16.5),
                                                            fontFamily: fonts.regular,
                                                            textAlign: 'center',
                                                        }}>{'מומלץ לצלם על רקע כהה'}</Text>
                                                    </Animated.View>
                                                </View>
                                            )}

                                            {alertMoreThanFive && (
                                                <Animated.View
                                                    style={[__inlineStyles.sczhe3, {opacity: this.fadeAnim}]}>
                                                    <Text style={{
                                                        alignSelf: 'center',
                                                        color: '#fff',
                                                        fontSize: sp(16.5),
                                                        fontFamily: fonts.regular,
                                                        textAlign: 'center'
                                                    }}>
                                                        {'לא ניתן לצלם יותר מ- 30 תמונות ברצף'}
                                                    </Text>
                                                </Animated.View>
                                            )}

                                            {(tabType === 'RNCamera' && (pictures.length > 1 || (pictures.length === 1 && takeMorePhotos === true))) && (
                                                <View style={__inlineStyles.s1qnxc3h}>
                                                    <TouchableOpacity
                                                        onPress={this.goToEditPhotosScreen}
                                                        hitSlop={{top: 5, bottom: 5, left: 5, right: 5}}
                                                        style={__inlineStyles.s103oold}>
                                                        <Text style={{
                                                            position: 'absolute',
                                                            bottom: 10,
                                                            right: 12,
                                                            color: '#fff',
                                                            zIndex: 999,
                                                            elevation: 999,
                                                            fontSize: sp(15),
                                                            fontFamily: fonts.regular
                                                        }}>
                                                            {picturesCheck}
                                                        </Text>
                                                        <CustomIcon style={__inlineStyles.se0b2k2} name={'tick'}
                                                                    size={20} color={'#ffffff'}/>
                                                    </TouchableOpacity>

                                                    <ScrollView
                                                        horizontal
                                                        showsHorizontalScrollIndicator={false}
                                                        scrollEventThrottle={16}
                                                        contentContainerStyle={{
                                                            flexDirection: 'row-reverse',
                                                            alignSelf: 'center',
                                                            zIndex: 996,
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            height: 91,
                                                        }}>
                                                        {pictures.map((p, i) => (
                                                            <TouchableOpacity
                                                                onPress={this.checkPhoto(i)}
                                                                key={i}
                                                                style={{
                                                                    borderColor: '#a39c93',
                                                                    borderWidth: 1,
                                                                    marginLeft: (i + 1 === pictures.length) ? 22.5 : 6.5,
                                                                    position: 'relative',
                                                                }}>
                                                                <FastImage resizeMode="cover"
                                                                           style={__inlineStyles.so02li5}
                                                                           source={{
                                                                               uri: p.uri,
                                                                               priority: FastImage.priority.normal,
                                                                           }}/>
                                                                {p.check === true && (
                                                                    <CustomIcon style={__inlineStyles.s1yljin5}
                                                                                name={'tick'} size={24}
                                                                                color={'#ffffff'}/>
                                                                )}
                                                            </TouchableOpacity>
                                                        ))}
                                                    </ScrollView>
                                                </View>
                                            )}


                                            <TouchableOpacity onPress={this.takePicture} style={styles.capture}/>
                                        </Fragment>
                                    )}


                                </View>
                            )}


                            {((pictures.length === 1 && takeMorePhotos === false)) && (
                                <View style={__inlineStyles.sldpbdp}>
                                    <FastImage
                                        resizeMode="contain"
                                        style={__inlineStyles.si6ue9n}
                                        source={{
                                            uri: pictures[0].uri,
                                            priority: FastImage.priority.normal,
                                        }}
                                    />
                                </View>
                            )}

                            {(pictures.length === 1 && takeMorePhotos === false) && (
                                <View style={__inlineStyles.s1wg6xxe}>
                                    <TouchableOpacity
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        onPress={this.takeMorePicture}
                                        style={__inlineStyles.s1s1a9ns}>
                                        <CustomIcon
                                            name={'take-again-photo'}
                                            size={35}
                                            color={'#ffffff'}/>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={this.goToEditPhotosScreen}
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        style={__inlineStyles.sadqyrx}>
                                        <CustomIcon
                                            style={{
                                                transform: [{rotate: '180deg'}],
                                                marginRight: 5,
                                            }}
                                            name={'send-photos'}
                                            size={18}
                                            color={'#ffffff'}/>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </Fragment>
                    )}

                    {tabType === 'CameraRoll' && (
                        (isLoader === true) ? (
                            <View style={__inlineStyles.ss4peku}><ActivityIndicator color="#999999"/></View>
                        ) : (<Fragment>
                            <View style={{
                                height: 45,
                                borderBottomWidth: 1,
                                borderBottomColor: '#022258',
                                flexDirection: 'row-reverse',
                                justifyContent: cameraRollType === null
                                    ? 'space-between'
                                    : 'flex-start',
                                alignItems: 'center',
                                alignContent: 'center',
                                marginHorizontal: 10,
                                marginTop: 5,
                            }}>
                                {((cameraRollType === null && containerSelectedPhotos.length ===
                                    0) || cameraRollType !== null) && (
                                    <TouchableOpacity
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        onPress={(cameraRollType === null)
                                            ? this.setTab('RNCamera')
                                            : this.backToAlbums}
                                        style={__inlineStyles.s1smyam4}>
                                        <Icon
                                            name="chevron-small-right"
                                            type="entypo"
                                            size={50}
                                            color={'#022258'}
                                        />
                                    </TouchableOpacity>
                                )}

                                {(cameraRollType === null && containerSelectedPhotos.length >
                                    0) && (
                                    <TouchableOpacity
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        onPress={this.goToEditPhotosScreen}
                                        style={__inlineStyles.s15ebyps}>
                                        <Text style={{
                                            position: 'absolute',
                                            bottom: 7.5,
                                            right: 5,
                                            color: '#ffffff',
                                            fontSize: sp(10.5),
                                            fontFamily: fonts.regular,
                                        }}>{containerSelectedPhotos.length}</Text>
                                        <CustomIcon
                                            style={__inlineStyles.suw83w6}
                                            name={'tick'}
                                            size={19}
                                            color={'#ffffff'}/>
                                    </TouchableOpacity>
                                )}

                                {cameraRollType !== null && (
                                    <Fragment>
                                        <View style={__inlineStyles.smkvm4s}>
                                            <Text style={{
                                                fontSize: sp(19),
                                                color: '#022258',
                                                fontFamily: fonts.semiBold,
                                                textAlign: 'center',
                                            }}>{cameraRollType.title}</Text>
                                        </View>

                                        <View style={__inlineStyles.sstwpnw}/>
                                    </Fragment>
                                )}

                                {(cameraRollType === null) && (
                                    <TouchableOpacity
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        onPress={this.closeCameraModal}
                                        style={__inlineStyles.s1hsdpd1}>
                                        <Icon
                                            type="material-community"
                                            name="close"
                                            size={32}
                                            color={'#022258'}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>


                            {(((cameraRollType === null && refreshingPhotos) && albums &&
                                        albums.length === 0) ||
                                    ((cameraRollType !== null) && photos && photos.length === 0)) &&
                                (
                                    <View style={__inlineStyles.ss4peku}><ActivityIndicator color="#999999"/></View>)}

                            {(((cameraRollType === null && !refreshingPhotos) && albums &&
                                albums.length === 0)) && (
                                <View style={__inlineStyles.ss4peku}>
                                    {IS_IOS ? (
                                        <Text style={{
                                            fontSize: sp(24),
                                            color: '#022258',
                                            fontFamily: fonts.semiBold,
                                            textAlign: 'center',
                                        }}>{'לא נמצאו אלבומים'}</Text>
                                    ) : (
                                        <Pressable onPress={() => this.openAndroidPhotoPicker()} style={{
                                            backgroundColor: '#022258',
                                            paddingVertical: 14,
                                            paddingHorizontal: 18,
                                            borderRadius: 12,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            elevation: 2,
                                        }}>
                                            <Text style={{
                                                color: '#FFFFFF',
                                                fontSize: sp(16),
                                                fontFamily: fonts.semiBold,
                                                textAlign: 'center',
                                            }}>
                                                {'בחרו תמונות להעלאה'}
                                            </Text>
                                        </Pressable>
                                    )}
                                </View>)}

                            {(((cameraRollType === null) && albums && albums.length > 0) ||
                                ((cameraRollType !== null) && photos && photos.length > 0)) && (
                                <Fragment>
                                    <FlatList
                                        refreshControl={
                                            <RefreshControl
                                                refreshing={refreshing}
                                                onRefresh={this._onRefresh}
                                            />
                                        }
                                        extraData={refreshing || refreshingPhotos}
                                        showsVerticalScrollIndicator={false}
                                        style={{
                                            marginHorizontal: 10,
                                            borderBottomWidth: 1,
                                            borderBottomColor: '#022258',
                                            // transform: [{ scaleX: (cameraRollType === null) ? 1 : -1 }],
                                        }}
                                        contentStyle={{
                                            flex: 1,
                                            justifyContent: 'flex-end',
                                            alignItems: 'center',
                                        }}
                                        horizontal={false}
                                        scrollEventThrottle={IS_IOS ? 16 : 1}
                                        data={(cameraRollType === null) ? albums : this.formatRow(
                                            photos, 3)}
                                        renderItem={(cameraRollType === null)
                                            ? this.renderAlbum
                                            : this.renderPhotos}
                                        keyExtractor={(item, index) => cameraRollType === null
                                            ? `${item.title}`
                                            : `${index}`}
                                        bounces
                                        bouncesZoom
                                        enableOnAndroid
                                        initialNumToRender={30}
                                        maxToRenderPerBatch={30}
                                        updateCellsBatchingPeriod={40}
                                        windowSize={20}
                                        removeClippedSubviews
                                        key={cameraRollType}
                                        numColumns={(cameraRollType === null) ? 1 : 3}
                                        ItemSeparatorComponent={cameraRollType === null
                                            ? null
                                            : this.renderSeparatorView}
                                        onEndReachedThreshold={0.01}
                                        ListFooterComponent={() => (cameraRollType !== null && this.state.loadingMore && endCursor) ?
                                            <ActivityIndicator color="#999999"/> : null}
                                        onEndReached={(distanceFromEnd) => {
                                            if (cameraRollType !== null && !this.state.loadingMore && endCursor) {
                                                this.setState({loadingMore: true}, () => {
                                                    console.log('onEndReached', distanceFromEnd)
                                                    this.getPhotos(cameraRollType)()
                                                })
                                            }
                                        }}
                                    />
                                    {alertMoreThanThirty && (
                                        <Animated.View
                                            style={[__inlineStyles.s19wf9sd, {opacity: fadeAnimThirty,}]}>
                                            <Text style={{
                                                alignSelf: 'center',
                                                color: '#ffffff',
                                                fontSize: sp(16.5),
                                                fontFamily: fonts.regular,
                                                textAlign: 'center',
                                            }}>{'לא ניתן לבחור יותר מ- 30 תמונות'}</Text>
                                        </Animated.View>
                                    )}
                                </Fragment>
                            )}
                        </Fragment>)
                    )}

                    {(tabType === 'CameraRoll' ||
                        (tabType === 'RNCamera' && pictures.length === 0)) && (
                        <View style={__inlineStyles.s1irjklm}>
                            {containerSelectedPhotos.length > 0 ? (
                                <View
                                    style={[
                                        styles.nav, {
                                            opacity: 0.4,
                                            borderBottomWidth: 2,
                                            borderBottomColor: (tabType === 'RNCamera')
                                                ? '#022258'
                                                : '#cdcdcd',
                                        }]}>
                                    <Text style={[
                                        styles.navText,
                                        {
                                            opacity: 0.4,
                                            color: (tabType === 'RNCamera') ? '#022258' : '#cdcdcd',
                                        },
                                    ]}> מצלמה </Text>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={containerSelectedPhotos.length > 0
                                    ? null
                                    : this.setTab('RNCamera')}
                                                  activeOpacity={containerSelectedPhotos.length >
                                                  0 ? 0.4 : 0.6}
                                                  style={[
                                                      styles.nav, {
                                                          opacity: containerSelectedPhotos.length >
                                                          0 ? 0.4 : 1,
                                                          borderBottomWidth: 2,
                                                          borderBottomColor: (tabType ===
                                                              'RNCamera') ? '#022258' : '#cdcdcd',
                                                      }]}>
                                    <Text style={[
                                        styles.navText,
                                        {
                                            opacity: containerSelectedPhotos.length > 0 ? 0.4 : 1,
                                            color: (tabType === 'RNCamera') ? '#022258' : '#cdcdcd',
                                        },
                                    ]}> מצלמה </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity onPress={this.setTab('CameraRoll')}
                                              style={[
                                                  styles.nav, {
                                                      borderBottomWidth: 2,
                                                      borderBottomColor: (tabType ===
                                                          'CameraRoll') ? '#022258' : '#cdcdcd',
                                                  }]}>
                                <Text style={[
                                    styles.navText,
                                    {
                                        color: (tabType === 'CameraRoll') ? '#022258' : '#cdcdcd',
                                    },
                                ]}> גלריה </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {tabType === 'EditPhotos' && !openModalMergeFiles && !openModalEditFiles && (
                        <Fragment>
                            <View style={__inlineStyles.s1au6nck}>
                                <LinearGradient colors={['#d0d0d0cf', '#d5d5d585', '#f8f8f80f']}
                                                locations={[0, 0.7, 1]}
                                                style={__inlineStyles.sc6nfvv}/>
                                <View style={__inlineStyles.swwv00g}>
                                    <TouchableOpacity
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        onPress={this.closeCameraModal}
                                        style={__inlineStyles.s2m84z6}>
                                        <Image
                                            style={[
                                                {
                                                    alignSelf: 'center',
                                                    resizeMode: 'contain',
                                                    width: 17,
                                                    height: 17,
                                                }]}
                                            source={require('../../../../../assets/closeCameraModal.png')}
                                        />
                                    </TouchableOpacity>

                                    {(photosSelected.length > 1 && photosSelected[idxEditPhotos].mergeFiles === undefined) && (
                                        <TouchableOpacity
                                            hitSlop={{
                                                top: 30,
                                                bottom: 30,
                                                left: 30,
                                                right: 30,
                                            }}
                                            onPress={this.openModalMergeFiles}
                                            style={__inlineStyles.s1cg6c00}>
                                            <Image
                                                style={[
                                                    {
                                                        alignSelf: 'center',
                                                        resizeMode: 'contain',
                                                        width: 41 / 2,
                                                        height: 51 / 2,
                                                    }]}
                                                source={require('../../../../../assets/mergeFiles.png')}
                                            />
                                            <Text style={{
                                                color: '#ffffff',
                                                fontSize: sp(16.5),
                                                fontFamily: fonts.regular,
                                                textShadowColor: 'rgba(0, 0, 0, 0.40)',
                                                textShadowOffset: {
                                                    width: 1,
                                                    height: 1,
                                                },
                                                textShadowRadius: 1,
                                            }}>{'איחוד תמונות'}</Text>
                                        </TouchableOpacity>)}
                                    {(photosSelected.length > 0 && photosSelected[idxEditPhotos].mergeFiles !== undefined) && (
                                        <TouchableOpacity
                                            hitSlop={{
                                                top: 30,
                                                bottom: 30,
                                                left: 30,
                                                right: 30,
                                            }}
                                            onPress={this.openModalEditFiles}
                                            style={__inlineStyles.s1cg6c00}>
                                            <Image
                                                style={[
                                                    {
                                                        alignSelf: 'center',
                                                        resizeMode: 'contain',
                                                        width: 41 / 2,
                                                        height: 51 / 2,
                                                    }]}
                                                source={require('../../../../../assets/mergeFiles.png')}
                                            />
                                            <Text style={{
                                                color: '#ffffff',
                                                fontSize: sp(16.5),
                                                fontFamily: fonts.regular,
                                                textShadowColor: 'rgba(0, 0, 0, 0.40)',
                                                textShadowOffset: {
                                                    width: 1,
                                                    height: 1,
                                                },
                                                textShadowRadius: 1,
                                            }}>{'פיצול תמונות'}</Text>
                                        </TouchableOpacity>)}
                                    <TouchableOpacity
                                        onPress={this.removePhotoFromSelectedPhotos}
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                        style={__inlineStyles.s2m84z6}>
                                        <CustomIcon
                                            style={{
                                                textShadowColor: 'rgba(0, 0, 0, 0.40)',
                                                textShadowOffset: {
                                                    width: 1,
                                                    height: 1,
                                                },
                                                textShadowRadius: 1,
                                            }}
                                            name={'trash-ocr'}
                                            size={22}
                                            color={'#ffffff'}/>
                                    </TouchableOpacity>
                                </View>

                                {(photosSelected.length > 0) && (
                                    <Fragment>
                                        <FastImage
                                            resizeMode="contain"
                                            style={__inlineStyles.si6ue9n}
                                            source={{
                                                priority: FastImage.priority.normal,
                                                uri: photosSelected[idxEditPhotos].mergeFiles !== undefined ? photosSelected[idxEditPhotos].mergeFiles[0].uri : photosSelected[idxEditPhotos].uri
                                            }}
                                        />
                                    </Fragment>
                                )}
                            </View>
                            <SafeAreaView
                                edges={['bottom']}
                                style={__inlineStyles.s11i563s}>
                                <ScrollView
                                    showsHorizontalScrollIndicator={false}
                                    horizontal
                                    scrollEventThrottle={16}
                                    style={__inlineStyles.s15orq8q}
                                    contentContainerStyle={{
                                        flexDirection: 'row',
                                        alignSelf: 'center',
                                        zIndex: 996,
                                        alignItems: 'center',
                                        alignContent: 'center',
                                        justifyContent: 'center',
                                        height: 80,
                                        paddingTop: 10,
                                        marginBottom: 2,
                                    }}>
                                    {photosSelected.map((p, i) => {
                                        return (
                                            <TouchableOpacity
                                                onPress={this.selectPhoto(i)}
                                                style={{
                                                    borderColor: idxEditPhotos === i
                                                        ? '#022258'
                                                        : 'transparent',
                                                    borderWidth: 2,
                                                    marginLeft: (i === 0) ? 10 : 2,
                                                    position: 'relative',
                                                }}
                                                key={i}>
                                                {p.mergeFiles !== undefined && (
                                                    <View style={__inlineStyles.sgopqbg}>
                                                        <View style={__inlineStyles.s1d1uvol}>
                                                            <Text style={{
                                                                fontSize: sp(10.5),
                                                                color: '#ffffff',
                                                                fontFamily: fonts.semiBold,
                                                                textAlign: 'center',
                                                            }}>{p.mergeFiles.length}</Text>
                                                        </View>
                                                    </View>
                                                )}

                                                <FastImage
                                                    resizeMode="cover"
                                                    style={__inlineStyles.sjqd69q}
                                                    source={{
                                                        priority: FastImage.priority.normal,
                                                        uri: p.mergeFiles !== undefined ? p.mergeFiles[0].uri : p.uri
                                                    }}
                                                />
                                            </TouchableOpacity>
                                        )
                                    })}
                                </ScrollView>
                            </SafeAreaView>

                            <TouchableOpacity
                                activeOpacity={uploadPhotosPressDisabled ? 1 : 0.7}
                                onPress={uploadPhotosPressDisabled ? null : this.uploadPhotos}
                                hitSlop={{
                                    top: 10,
                                    bottom: 10,
                                    left: 10,
                                    right: 10,
                                }}
                                style={{
                                    width: 50,
                                    height: 50,
                                    alignItems: 'center',
                                    alignContent: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'column',
                                    borderRadius: 25,
                                    backgroundColor: '#00215c',
                                    position: 'absolute',
                                    bottom: IS_IOS ? 125 : 60,
                                    left: 7,
                                    zIndex: 99,
                                    elevation: 9,
                                }}>
                                <CustomIcon
                                    style={{
                                        transform: [{rotate: '180deg'}],
                                        marginRight: 5,
                                    }}
                                    name={'send-photos'}
                                    size={18}
                                    color={'#ffffff'}/>
                            </TouchableOpacity>
                        </Fragment>
                    )}

                    {tabType === 'EditPhotos' && (openModalMergeFiles || openModalEditFiles) && (
                        <Fragment>
                            <View style={__inlineStyles.snn4pxi}>
                                <TouchableOpacity
                                    hitSlop={{
                                        top: 10,
                                        bottom: 10,
                                        left: 10,
                                        right: 10,
                                    }}
                                    onPress={this.backToEditPhotos}
                                    style={__inlineStyles.s1smyam4}>
                                    <Icon
                                        name="chevron-small-right"
                                        type="entypo"
                                        size={50}
                                        color={'#022258'}
                                    />
                                </TouchableOpacity>

                                <Text style={{
                                    color: '#022258',
                                    fontSize: sp(19),
                                    fontFamily: fonts.regular,
                                    marginTop: 5,
                                    textAlign: 'right',
                                }}>
                                    {openModalMergeFiles ?
                                        ('בחרו את התמונות שתרצו לאחד למסמך\n' +
                                            'אחד, לפי הסדר')
                                        : ('בחרו את התמונות שתרצו להסיר \n' +
                                            'מהמסמך המאוחד')}
                                </Text>
                            </View>

                            <Fragment>
                                <FlatList
                                    extraData={this.state.photosSelectedGroup}
                                    showsVerticalScrollIndicator={false}
                                    style={{
                                        marginHorizontal: 10,
                                    }}
                                    contentStyle={{
                                        flex: 1,
                                        justifyContent: 'flex-end',
                                        alignItems: 'center',
                                    }}
                                    horizontal={false}
                                    scrollEventThrottle={IS_IOS ? 16 : 1}
                                    data={this.formatRow(openModalMergeFiles ? (photosSelected.filter(it => it.mergeFiles === undefined)) : (photosSelected[idxEditPhotos].mergeFiles), 3)}
                                    renderItem={this.renderPhotosForMerge}
                                    keyExtractor={(item, index) => `${index}`}
                                    bounces
                                    bouncesZoom
                                    initialNumToRender={10}
                                    maxToRenderPerBatch={8}
                                    updateCellsBatchingPeriod={40}
                                    windowSize={8}
                                    removeClippedSubviews
                                    enableOnAndroid
                                    key={'photosSelectedGroup'}
                                    numColumns={3}
                                    ItemSeparatorComponent={null}
                                />

                                <TouchableOpacity
                                    activeOpacity={(openModalMergeFiles && this.state.photosSelectedGroup.length === 0) ? 1 : 0.7}
                                    onPress={(openModalMergeFiles && this.state.photosSelectedGroup.length === 0) ? null : (openModalMergeFiles ? this.mergeFilesFromGroup : this.splitFilesFromGroup)}
                                    hitSlop={{
                                        top: 10,
                                        bottom: 10,
                                        left: 10,
                                        right: 10,
                                    }}
                                    style={__inlineStyles.s1ualeju}>
                                    <CustomIcon
                                        style={{}}
                                        name={'tick'}
                                        size={19}
                                        color={'#ffffff'}/>
                                </TouchableOpacity>
                            </Fragment>
                        </Fragment>
                    )}

                    {editPicture && (
                        <Crop
                            takeMorePictureFromCrop={this.takeMorePictureFromCrop}
                            returnToCamera={this.closeCropAndreturnToCamera}
                            closeCrop={this.closeCrop}
                            updateImage={this.updateImage}
                            rectangleCoordinates={this.state.rectangleCoordinates}
                            initialImage={this.state.initialImage}
                            goToEditPhotosScreen={this.goToEditPhotosScreen}
                            height={this.state.imageHeight}
                            width={this.state.imageWidth}
                            overlayColor="rgba(18,190,210, 1)"
                            overlayStrokeColor="rgba(20,190,210, 1)"
                            handlerColor="rgba(20,150,160, 1)"
                            enablePanStrict={false}
                            imageUri={this.state.initialImage}
                            imageWidth={this.state.imageWidth}
                            imageHeight={this.state.imageHeight}
                            onChange={(rc) => {
                                console.log('rectangleCoordinates', rc);
                            }}
                        />
                    )}
                    {(isLoaderCrop === true) && (
                        <View
                            style={[
                                {
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    top: 0,
                                    elevation: 9999,
                                    zIndex: 999999,
                                    alignSelf: 'center',
                                    width: '100%',
                                    height: '100%',
                                    flex: 1,
                                    justifyContent: 'center',
                                    backgroundColor: 'rgba(0,0,0,0.75)',
                                }]}>
                            <View style={__inlineStyles.ss4peku}><ActivityIndicator color="#999999"/></View>
                        </View>
                    )}
                </SafeAreaView>
                <Modal
                    animationType="none"
                    transparent
                    visible={modalAlert && modalAlert.visible}>
                    <View style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.75)',
                    }}>
                        <View style={modalAlert.styleWrap ? modalAlert.styleWrap : {}}>
                            {modalAlert.children.header}

                            <View style={__inlineStyles.s1gs1nh1}>
                                {modalAlert.children.body}
                            </View>

                            {modalAlert.children.footer}
                        </View>
                    </View>
                </Modal>
            </Animated.View>
        )
    }
}


export default withTranslation()(CameraModal);


const __inlineStyles = StyleSheet.create({
        s1m5z52q: {
            flexDirection: 'column',
            alignItems: 'flex-end',
            justifyContent: 'center'
        },
        sxe145g: {
            width: 85,
            height: 90,
            position: 'relative'
        },
        sgopqbg: {
            width: 15.5,
            height: 15.5,
            borderRadius: 7.75,
            borderColor: 'white',
            borderWidth: 1,
            backgroundColor: 'transparent',
            position: 'absolute',
            top: 2,
            right: 2,
            zIndex: 999
        },
        snf3bzx: {
            width: 85,
            height: 90
        },
        s117aguz: {
            height: 19,
            width: '100%'
        },
        span3s8: {
            height: 40,
            flexDirection: 'row-reverse',
            justifyContent: 'flex-start',
            alignSelf: 'flex-end',
            width: 137,
            borderBottomWidth: 1,
            borderBottomColor: '#022258'
        },
        s175kdxd: {
            marginHorizontal: 20,
            height: 45,
            flexDirection: 'row-reverse',
            justifyContent: 'flex-end'
        },
        s1y5xs49: {
            width: 65
        },
        s1b2xt82: {
            flex: 1,
            flexDirection: 'column'
        },
        s9l0el0: {
            width: '100%',
            flex: 1,
            justifyContent: 'flex-end',
            alignItems: 'center'
        },
        s1p4wv8b: {
            width: '100%',
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 40
        },
        swp95t5: {
            flexDirection: 'row-reverse',
            justifyContent: 'center',
            alignItems: 'center',
            alignContent: 'center',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
        },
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
            marginBottom: 136
        },
        s1qnxc3h: {
            flexDirection: 'row',
            justifyContent: 'center',
            height: 132,
            zIndex: 999,
            elevation: 999,
        },
        s103oold: {
            width: 50,
            height: 50,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            borderRadius: 25,
            backgroundColor: '#00215c',
            position: 'absolute',
            top: 0,
            left: 31,
            zIndex: 999,
            elevation: 999,
        },
        se0b2k2: {
            marginTop: -5,
            marginLeft: -3
        },
        so02li5: {
            width: 73,
            height: 91
        },
        s1yljin5: {
            position: 'absolute',
            top: 35,
            right: 22.5,
            zIndex: 999
        },
        sldpbdp: {
            alignSelf: 'center',
            width: '100%',
            height: '100%',
            flex: 1,
            backgroundColor: 'black'
        },
        si6ue9n: {
            alignSelf: 'center',
            width: '100%',
            height: '100%',
            flex: 1
        },
        s1wg6xxe: {
            flexDirection: 'row-reverse',
            justifyContent: 'space-between',
            alignContent: 'flex-start',
            height: 80,
            paddingHorizontal: 22.5,
            position: 'absolute',
            bottom: 0,
            right: 0,
            left: 0,
            zIndex: 999,
            elevation: 999,
        },
        s1s1a9ns: {
            width: 40,
            height: 40,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'center',
            flexDirection: 'column'
        },
        sadqyrx: {
            width: 40,
            height: 40,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            borderRadius: 20,
            backgroundColor: '#00215c'
        },
        ss4peku: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center'
        },
        s1smyam4: {
            marginRight: -6,
            marginTop: -3
        },
        s15ebyps: {
            marginRight: 5,
            width: 36,
            height: 36,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            borderRadius: 18,
            backgroundColor: '#00215c',
            zIndex: 999
        },
        suw83w6: {
            marginTop: -3,
            marginLeft: -1
        },
        smkvm4s: {
            alignSelf: 'center',
            flex: 90
        },
        sstwpnw: {
            flex: 10
        },
        s1hsdpd1: {
            marginLeft: 5,
            marginTop: 6
        },
        s19wf9sd: {
            position: 'absolute',
            top: 257,
            left: '50%',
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
            marginLeft: -130.75
        },
        s1irjklm: {
            flex: 0,
            flexDirection: 'row-reverse',
            justifyContent: 'center',
            height: 60,
            backgroundColor: 'white',
            paddingHorizontal: 15
        },
        s1au6nck: {
            flex: 1,
            color: '#ffffff'
        },
        sc6nfvv: {
            height: 65,
            position: 'absolute',
            top: 0,
            right: 0,
            left: 0,
            zIndex: 98,
            elevation: 1
        },
        swwv00g: {
            flexDirection: 'row-reverse',
            justifyContent: 'space-between',
            alignContent: 'flex-start',
            alignItems: 'flex-start',
            height: 80,
            paddingHorizontal: 22.5,
            position: 'absolute',
            top: 0,
            paddingTop: 15,
            right: 0,
            left: 0,
            zIndex: 99,
            elevation: 2
        },
        s2m84z6: {
            width: 20,
            height: 30,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'flex-start',
            flexDirection: 'column'
        },
        s1cg6c00: {
            width: 110,
            height: 45,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'flex-start',
            flexDirection: 'column'
        },
        s11i563s: {
            height: 80,
            position: 'relative'
        },
        s15orq8q: {
            flex: 1,
            elevation: 7,
            zIndex: 97
        },
        s1d1uvol: {
            width: 14,
            height: 14,
            backgroundColor: '#022258',
            borderRadius: 7,
            opacity: 1
        },
        sjqd69q: {
            width: 71,
            height: 70
        },
        snn4pxi: {
            height: 68,
            flexDirection: 'row-reverse',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            alignContent: 'center',
            marginHorizontal: 10,
            marginTop: 5
        },
        s6gt9t1: {
            marginHorizontal: 10
        },
        s1ualeju: {
            width: 50,
            height: 50,
            alignItems: 'center',
            alignContent: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            borderRadius: 25,
            backgroundColor: '#00215c',
            position: 'absolute',
            bottom: 60,
            left: 15,
            zIndex: 99,
            elevation: 9
        },
        s1gs1nh1: {
            flex: 1,
            flexDirection: 'row-reverse',
            justifyContent: 'flex-start',
            marginTop: 20
        }
    }
);
