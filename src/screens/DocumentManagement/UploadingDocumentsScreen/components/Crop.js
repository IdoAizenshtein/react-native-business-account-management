/* eslint-disable no-shadow */
import React, {PureComponent} from 'react';
import {Dimensions, Image, PanResponder, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Modal from '../../../../components/Modal/AppModal';
import Svg, {Circle, Polygon, Rect} from 'react-native-svg';
import CustomIcon from '../../../../components/Icons/Fontello';
import OpenCV from '../../../../NativeModules/OpenCV';
import {sp} from '../../../../utils/func';
import {fonts} from '../../../../styles/vars';
import {withTranslation} from 'react-i18next'
import FastImage from '@d11/react-native-fast-image';

const s = props =>
    StyleSheet.create({
        handlerI: {
            borderRadius: 0,
            height: 10,
            width: 10,
            backgroundColor: '#022258',
        },
        handlerRound: {
            width: 26,
            position: 'absolute',
            height: 26,
            borderRadius: 13,
            borderWidth: 1,
            borderColor: '#038ed6',
            backgroundColor: '#ffffff',
        },
        handlerCenterRound: {
            width: 51,
            height: 10,
            borderRadius: 5,
            borderWidth: 1,
            borderColor: '#038ed6',
            backgroundColor: 'white',
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginLeft: -25.5,
            marginTop: -5,
        },
        handlerCenterRound2: {
            width: 51,
            height: 10,
            borderRadius: 5,
            borderWidth: 1,
            borderColor: 'yellow',
            backgroundColor: 'transparent',
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginLeft: -25.5,
            marginTop: -5,
        },
        handlerBox: {
            height: 150,
            width: 150,
            backgroundColor: 'blue',
            borderRadius: 5,
        },
        image: {
            position: 'absolute',
            alignSelf: 'center',
            top: 0,
            right: 0,
            left: 0
        },
        bottomButton: {
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#022258',
            borderRadius: 4,
            zIndex: 3,
            height: 40,
            width: 40,
        },
        handler: {
            height: 26,
            width: 26,
            overflow: 'visible',
            // marginLeft: -30,
            // backgroundColor: 'red',
            // marginTop: -30,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
        },
        handlerCenter: {
            height: 51,
            width: 51,
            overflow: 'visible',
            // marginLeft: -30,
            // backgroundColor: 'red',
            // marginTop: -30,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
        },
        cropContainer: {
            backgroundColor: 'red',
            position: 'absolute',
            left: 0,
            width: Dimensions.get('window').width,
            top: 0,
        },
        closeCrop: {
            position: 'absolute',
            top: 20,
            right: 17.5,
            zIndex: 99,
        },
        boxTopLeft: {
            height: 15,
            width: 15,
            backgroundColor: 'blue',
            borderRadius: 7.5,
        },
        boxTopRight: {
            height: 15,
            width: 15,
            backgroundColor: 'red',
            borderRadius: 7.5,
        },
        boxBottomLeft: {
            height: 15,
            width: 15,
            backgroundColor: 'yellow',
            borderRadius: 7.5,
        },
        boxBottomRight: {
            height: 15,
            width: 15,
            backgroundColor: 'green',
            borderRadius: 7.5,
        },
        boxCenterHor: {
            height: 15,
            width: 25,
            backgroundColor: 'black',
            borderWidth: 1,
            borderColor: 'white',
            borderRadius: 7.5,
        },
        boxCenter: {
            height: 25,
            width: 15,
            backgroundColor: 'black',
            borderWidth: 1,
            borderColor: 'white',
            borderRadius: 7.5,
        },
    });


const HIT_RADIUS = 28;
const CORNER_R = 12;
const MID_LEN = 72;
const MID_THICK = 16;
const STROKE = '#11B7FF';
const STROKE_W = 5;
const PADDING_V = 16;
const MIN_W = 40;
const MIN_H = 40;

const ensureFileUri = (p) => !p ? '' : (p.startsWith('file://') ? p : `file://${p}`);

class Crop extends PureComponent {
    busy = false;
    _raf = null;
    _unmounted = false;

    constructor(props) {
        super(props);
        const {dispW, dispH} = this.computeDisplaySize(props.imageWidth, props.imageHeight);
        const init = this.initCorners(dispW, dispH, props.rectangleCoordinates);

        this.state = {
            detectRectangleImage: false,
            iw: props.imageWidth,
            ih: props.imageHeight,
            dispW, dispH,
            tl: init.tl, tr: init.tr, br: init.br, bl: init.bl,
            image: props.imageUri,
            active: null,
            modalAlert: {
                visible: false,
                children: {
                    header: null,
                    body: null,
                    footer: null,
                },
                styleWrap: null,
            },
            newImage: false,
        };

        this._pan = PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (evt) => {
                const {locationX, locationY} = evt.nativeEvent;
                const handle = this.pickHandle(locationX, locationY);
                this._snapshot = this.getCorners(); // שמור מצב לפני גרירה
                this.setState({active: handle});
            },
            onPanResponderMove: (evt, gs) => {
                if (!this.state.active) return;
                if (this._raf) return;
                const {dx, dy} = gs;
                this._raf = requestAnimationFrame(() => {
                    this._raf = null;
                    this.dragHandle(this.state.active, dx, dy);
                    this.emitChange();
                });
            },
            onPanResponderRelease: () => {
                if (this._raf) {
                    cancelAnimationFrame(this._raf);
                    this._raf = null;
                }
                this.setState({active: null});
            },
            onPanResponderTerminate: () => {
                if (this._raf) {
                    cancelAnimationFrame(this._raf);
                    this._raf = null;
                }
                this.setState({active: null});
            },
        });
    }

    componentWillUnmount() {
        this._unmounted = true;
        if (this._raf) {
            cancelAnimationFrame(this._raf);
            this._raf = null;
        }
    }

    gestureIsPress = gestureState => {
        return Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5;
    };

    slideClose = () => {
        const {closeCrop} = this.props;
        closeCrop();
    };

    returnToCamera = () => {
        const {returnToCamera} = this.props;
        returnToCamera();
    };
    closeAlertModal = () => {
        const modalAlert = Object.assign({}, this.state.modalAlert);
        modalAlert.visible = false;
        modalAlert.children = {
            header: null,
            body: null,
            footer: null,
        };
        modalAlert.styleWrap = null;
        this.setState({
            modalAlert,
        });
    };

    detectRectangle(imageSource) {
        return new Promise((resolve) => {
            if (Platform.OS === 'android') {
                OpenCV.detectRectangle(imageSource)
                    .then(resolve)
                    .catch(err => {
                        console.error('detectRectangle android failed:', err);
                        resolve(null);
                    });
            } else {
                OpenCV.detectDocument(imageSource)
                    .then(({detectedRectangle, dimensions, confidence}) => {
                        if (!detectedRectangle || detectedRectangle === false) {
                            return resolve(null);
                        }
                        resolve({detectedRectangle, dimensions, confidence});
                    })
                    .catch((err) => {
                        console.error('Scan failed:', err);
                        resolve(null);
                    });
            }
        });
    }

    cropAndPerspectiveTransformCorrection(imageSource, corners) {
        return new Promise((resolve) => {
            if (Platform.OS === 'android') {
                OpenCV.cropAndPerspectiveTransformCorrection(imageSource, corners)
                    .then(resolve)
                    .catch(err => resolve(err));
            } else {
                console.log('cropAndPerspectiveTransformCorrection', corners);
                OpenCV.warpAndEnhance(imageSource, corners, {

                })
                    .then((res) => {
                        console.log('warpAndEnhance res', res);
                        if (!res || !res.path) {
                            return resolve(null);
                        }
                        resolve({newImagePath: res.path});
                    })
                    .catch((err) => {
                        console.error('warpAndEnhance failed:', err);
                        resolve(null);
                    });
            }
        });
    }

    updateImage = takeMorePictureFromCrop => {
        this.props.updateImage(ensureFileUri(this.state.image), !!takeMorePictureFromCrop);
    };

    takeMorePictureFromCrop = () => {
        if (this.busy) return;
        this.crop(true);
    };
    getCornersSrc = () => {
        const {tl, tr, br, bl} = this.state;
        return {
            tl: this.dispToSrc(tl),
            tr: this.dispToSrc(tr),
            br: this.dispToSrc(br),
            bl: this.dispToSrc(bl),
        };
    };

    crop = async (takeMorePictureFromCrop) => {
        if (this.busy) return;
        this.busy = true;
        try {
            takeMorePictureFromCrop =
                typeof takeMorePictureFromCrop === 'boolean' &&
                takeMorePictureFromCrop === true;

            const {tl, tr, br, bl} = this.getCornersSrc();
            const {iw, ih} = this.state;

            const aTop = this.edgeAngleDeg(tl, tr);
            const aRight = this.edgeAngleDeg(tr, br);
            const aBottom = this.edgeAngleDeg(bl, br);
            const aLeft = this.edgeAngleDeg(tl, bl);

            const MIN_DEG = 25;
            const near90 = (deg) => Math.abs(Math.abs(deg) - 90) < MIN_DEG;
            const near0 = (deg) => Math.abs(deg) < MIN_DEG;


            if (
                !near0(aTop) || !near0(aBottom) || !near90(aRight) || !near90(aLeft)
                // aTop + 90 < 50 ||
                // aBottom + 90 < 50 ||
                // aRight < 50 ||
                // aLeft < 50
            ) {
                const modalAlert = Object.assign({}, this.state.modalAlert);
                modalAlert.visible = true;
                modalAlert.children = {
                    header: (
                        <View
                            style={{
                                height: 40,
                                flexDirection: 'row-reverse',
                                justifyContent: 'flex-start',
                                alignSelf: 'flex-end',
                                width: 137,
                                borderBottomWidth: 1,
                                borderBottomColor: '#022258',
                            }}>
                            <Text
                                style={{
                                    paddingHorizontal: 20,
                                    paddingTop: 10,
                                    color: '#022258',
                                    fontSize: sp(18),
                                    fontFamily: fonts.semiBold,
                                    textAlign: 'center',
                                }}>
                                {'שגיאה'}
                            </Text>
                        </View>
                    ),
                    body: (
                        <Text
                            style={{
                                paddingHorizontal: 20,
                                color: '#022258',
                                fontSize: sp(18),
                                fontFamily: fonts.semiBold,
                                textAlign: 'right',
                            }}>
                            {'צורת החיתוך לא תקינה'}
                        </Text>
                    ),
                    footer: (
                        <View
                            style={{
                                marginHorizontal: 20,
                                height: 45,
                                flexDirection: 'row-reverse',
                                justifyContent: 'flex-end',
                            }}>
                            <TouchableOpacity
                                onPress={this.closeAlertModal}
                                style={{
                                    width: 65,
                                }}>
                                <Text
                                    style={{
                                        color: '#038ed6',
                                        fontSize: sp(18),
                                        fontFamily: fonts.semiBold,
                                    }}>
                                    {'אישור'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ),
                };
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
                };
                this.busy = false;

                return this.setState({
                    modalAlert,
                });
            }
            const allPoints = {
                topLeft: {x: tl.x, y: tl.y},
                topRight: {x: tr.x, y: tr.y},
                bottomRight: {x: br.x, y: br.y},
                bottomLeft: {x: bl.x, y: bl.y},
            }
            const corners = {
                topLeft: allPoints.topLeft,
                topRight: allPoints.topRight,
                bottomRight: allPoints.bottomRight,
                bottomLeft: allPoints.bottomLeft,
                height: ih,
                width: iw,
            };
            this.cropAndPerspectiveTransformCorrection(
                ensureFileUri(this.state.image),
                corners,
            )
                .then(res => {
                    if (this._unmounted) return;

                    // console.log(res);
                    const outPath = res && (res.newImagePath || res.newImage);
                    if (outPath) {
                        const uri = ensureFileUri(outPath);
                        if (this._unmounted) return;
                        this.setState(
                            {image: uri, newImage: true},
                            () => {
                                if (this._unmounted) return;
                                this.updateImage(takeMorePictureFromCrop);
                                this.busy = false;
                            }
                        );
                    } else {
                        if (this._unmounted) return;
                        this.setState({newImage: true}, () => {
                            if (this._unmounted) return;
                            this.updateImage(takeMorePictureFromCrop);
                            this.busy = false;
                        });
                    }
                    // this.slideClose()
                })
                .catch(err => {
                    this.busy = false;
                    if (this._unmounted) return;
                    console.log('err', err);
                    this.setState({
                        newImage: true,
                    }, () => {
                        if (this._unmounted) return;
                        if (takeMorePictureFromCrop) {
                            this.props.takeMorePictureFromCrop();
                        } else {
                            this.slideClose();
                        }
                    });
                });
        } finally {
            // this.busy = false;
        }
    };


    srcToDisp = (pt) => {
        const {iw, ih, dispW, dispH} = this.state;
        const scaleX = dispW / iw;
        const scaleY = dispH / ih;
        return {x: pt.x * scaleX, y: pt.y * scaleY};
    };
    dispToSrc = (pt) => {
        const {iw, ih, dispW, dispH} = this.state;
        const scaleX = iw / dispW;
        const scaleY = ih / dispH;
        return {x: pt.x * scaleX, y: pt.y * scaleY};
    };
    applyDetectedRectangle = (rectSrc) => {
        const {dispW, dispH} = this.state;
        let tl = this.srcToDisp(rectSrc.topLeft);
        let tr = this.srcToDisp(rectSrc.topRight);
        let br = this.srcToDisp(rectSrc.bottomRight);
        let bl = this.srcToDisp(rectSrc.bottomLeft);

        ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {}));
        if (this._unmounted) return;
        this.setState({tl, tr, br, bl, detectRectangleImage: true,}, () => this.emitChange());
    };

    detectAndApplyIfNeeded = async () => {
        try {
            const res = await this.detectRectangle(ensureFileUri(this.props.imageUri));
            if (this._unmounted) return;

            const corners = res && res.detectedRectangle;
            const dimensions = res && res.dimensions;

            if (!corners || !corners.topLeft) {
                this.setState({detectRectangleImage: true});
                return;
            }

            // אם הנייטיב החזיר מידות – משתמשים בהן במקום ב-props.imageWidth / imageHeight
            if (dimensions && dimensions.width && dimensions.height) {
                const iw = dimensions.width;
                const ih = dimensions.height;
                const {dispW, dispH} = this.computeDisplaySize(iw, ih);

                this.setState(
                    {iw, ih, dispW, dispH},
                    () => {
                        if (this._unmounted) return;

                        // מיון פינות כמו שעשית
                        const cornerArray = [
                            {corner: corners.topLeft},
                            {corner: corners.topRight},
                            {corner: corners.bottomLeft},
                            {corner: corners.bottomRight},
                        ];

                        cornerArray.sort((a, b) =>
                            a.corner.y < b.corner.y ? -1 : a.corner.y > b.corner.y ? 1 : 0,
                        );

                        const topPair = [cornerArray[0].corner, cornerArray[1].corner];
                        const bottomPair = [cornerArray[2].corner, cornerArray[3].corner];

                        const tlSrc = topPair[0].x <= topPair[1].x ? topPair[0] : topPair[1];
                        const trSrc = topPair[0].x > topPair[1].x ? topPair[0] : topPair[1];
                        const blSrc = bottomPair[0].x <= bottomPair[1].x ? bottomPair[0] : bottomPair[1];
                        const brSrc = bottomPair[0].x > bottomPair[1].x ? bottomPair[0] : bottomPair[1];

                        const rectSrcSorted = {
                            topLeft: tlSrc,
                            topRight: trSrc,
                            bottomRight: brSrc,
                            bottomLeft: blSrc,
                        };

                        this.applyDetectedRectangle(rectSrcSorted);
                    },
                );
            } else {
                // fallback ישן אם אין dimensions (למשל אנדרואיד או באג)
                const cornerArray = [
                    {corner: corners.topLeft},
                    {corner: corners.topRight},
                    {corner: corners.bottomLeft},
                    {corner: corners.bottomRight},
                ];

                cornerArray.sort((a, b) =>
                    a.corner.y < b.corner.y ? -1 : a.corner.y > b.corner.y ? 1 : 0,
                );

                const topPair = [cornerArray[0].corner, cornerArray[1].corner];
                const bottomPair = [cornerArray[2].corner, cornerArray[3].corner];

                const tlSrc = topPair[0].x <= topPair[1].x ? topPair[0] : topPair[1];
                const trSrc = topPair[0].x > topPair[1].x ? topPair[0] : topPair[1];
                const blSrc = bottomPair[0].x <= bottomPair[1].x ? bottomPair[0] : bottomPair[1];
                const brSrc = bottomPair[0].x > bottomPair[1].x ? bottomPair[0] : bottomPair[1];

                const rectSrcSorted = {
                    topLeft: tlSrc,
                    topRight: trSrc,
                    bottomRight: brSrc,
                    bottomLeft: blSrc,
                };

                this.applyDetectedRectangle(rectSrcSorted);
            }
        } catch (e) {
            if (this._unmounted) return;
            console.log('detectAndApplyIfNeeded error:', e);
            this.setState({detectRectangleImage: true});
        }
    };

    // detectAndApplyIfNeeded = async () => {
    //     try {
    //         const rectSrc = await this.detectRectangle(ensureFileUri(this.props.imageUri));
    //         if (this._unmounted) return;
    //         const corners = rectSrc && rectSrc.detectedRectangle;
    //         if (!corners || !corners.topLeft) {
    //             if (this._unmounted) return;
    //             this.setState({detectRectangleImage: true});
    //             return;
    //         }
    //
    //
    //         const cornerArray = [
    //             {corner: corners.topLeft},
    //             {corner: corners.topRight},
    //             {corner: corners.bottomLeft},
    //             {corner: corners.bottomRight},
    //         ];
    //
    //         cornerArray.sort((a, b) => (a.corner.y < b.corner.y ? -1 : a.corner.y > b.corner.y ? 1 : 0));
    //
    //         const topPair = [cornerArray[0].corner, cornerArray[1].corner];
    //         const bottomPair = [cornerArray[2].corner, cornerArray[3].corner];
    //
    //         const tlSrc = topPair[0].x <= topPair[1].x ? topPair[0] : topPair[1];
    //         const trSrc = topPair[0].x > topPair[1].x ? topPair[0] : topPair[1];
    //         const blSrc = bottomPair[0].x <= bottomPair[1].x ? bottomPair[0] : bottomPair[1];
    //         const brSrc = bottomPair[0].x > bottomPair[1].x ? bottomPair[0] : bottomPair[1];
    //
    //         const rectSrcSorted = {
    //             topLeft: tlSrc,
    //             topRight: trSrc,
    //             bottomRight: brSrc,
    //             bottomLeft: blSrc,
    //         };
    //         console.log('rectSrcSorted', rectSrcSorted)
    //         if (this._unmounted) return;
    //         this.applyDetectedRectangle(rectSrcSorted);
    //     } catch (e) {
    //         if (this._unmounted) return;
    //         console.log('detectAndApplyIfNeeded error:', e);
    //     }
    // };

    async componentDidMount() {
        await this.detectAndApplyIfNeeded();
    }

    componentDidUpdate(prevProps) {
        if (
            prevProps.imageWidth !== this.props.imageWidth ||
            prevProps.imageHeight !== this.props.imageHeight
        ) {
            const {dispW, dispH} = this.computeDisplaySize(this.props.imageWidth, this.props.imageHeight);
            const init = this.initCorners(dispW, dispH, this.props.rectangleCoordinates);
            this.setState(
                {
                    iw: this.props.imageWidth,
                    ih: this.props.imageHeight,
                    dispW, dispH,
                    tl: init.tl, tr: init.tr, br: init.br, bl: init.bl,
                },
                () => {
                    this.detectAndApplyIfNeeded();
                }
            );
        } else if (prevProps.rectangleCoordinates !== this.props.rectangleCoordinates) {
            const init = this.initCorners(this.state.dispW, this.state.dispH, this.props.rectangleCoordinates);
            this.setState({tl: init.tl, tr: init.tr, br: init.br, bl: init.bl});
        }
    }

    computeDisplaySize = (iw, ih) => {
        const {width: winW, height: winH} = Dimensions.get('window');
        const dispW_byWidth = winW;
        const dispH_byWidth = Math.round(dispW_byWidth * (ih / iw));
        const maxH = winH - PADDING_V * 2;

        if (dispH_byWidth <= maxH) {
            return {dispW: dispW_byWidth, dispH: dispH_byWidth};
        }
        const scale = maxH / ih;
        return {dispW: Math.round(iw * scale), dispH: Math.round(ih * scale)};
    };

    initCorners = (dispW, dispH, rc) => {
        const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
        if (rc && rc.topLeft && rc.topRight && rc.bottomRight && rc.bottomLeft) {
            const tl = {x: clamp(rc.topLeft.x, 0, dispW), y: clamp(rc.topLeft.y, 0, dispH)};
            const tr = {x: clamp(rc.topRight.x, 0, dispW), y: clamp(rc.topRight.y, 0, dispH)};
            const br = {x: clamp(rc.bottomRight.x, 0, dispW), y: clamp(rc.bottomRight.y, 0, dispH)};
            const bl = {x: clamp(rc.bottomLeft.x, 0, dispW), y: clamp(rc.bottomLeft.y, 0, dispH)};
            const {tl: tl2, tr: tr2, br: br2, bl: bl2} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH);
            return {tl: tl2, tr: tr2, br: br2, bl: bl2};
        }
        const insetX = Math.round(dispW * 0.1);
        const insetY = Math.round(dispH * 0.1);
        return {
            tl: {x: insetX, y: insetY},
            tr: {x: dispW - insetX, y: insetY},
            br: {x: dispW - insetX, y: dispH - insetY},
            bl: {x: insetX, y: dispH - insetY},
        };
    };

    getCorners = () => {
        const {tl, tr, br, bl} = this.state;
        return {tl: {...tl}, tr: {...tr}, br: {...br}, bl: {...bl}};
    };

    emitChange = () => {
        if (!this.props.onChange) return;
        const {tl, tr, br, bl} = this.state;
        this.props.onChange({
            topLeft: {x: tl.x, y: tl.y},
            topRight: {x: tr.x, y: tr.y},
            bottomRight: {x: br.x, y: br.y},
            bottomLeft: {x: bl.x, y: bl.y},
        });
    };


    // enforceNoCross = (c, dispW, dispH, locks = {}) => {
    //     let {tl, tr, br, bl} = c;
    //     const clampPt = (p) => this.clampPt(p, dispW, dispH);
    //     tl = clampPt(tl);
    //     tr = clampPt(tr);
    //     br = clampPt(br);
    //     bl = clampPt(bl);
    //
    //     let leftEdge = Math.max(tl.x, bl.x);
    //     let rightEdge = Math.min(tr.x, br.x);
    //
    //     if (rightEdge - leftEdge < MIN_W) {
    //         if (locks.lockLeft) {
    //             const target = leftEdge + MIN_W;
    //             tr.x = Math.max(tr.x, target);
    //             br.x = Math.max(br.x, target);
    //         } else if (locks.lockRight) {
    //             const target = rightEdge - MIN_W;
    //             tl.x = Math.min(tl.x, target);
    //             bl.x = Math.min(bl.x, target);
    //         } else {
    //             const target = leftEdge + MIN_W;
    //             tr.x = Math.max(tr.x, target);
    //             br.x = Math.max(br.x, target);
    //         }
    //     }
    //
    //     let topEdge = Math.min(tl.y, tr.y);
    //     let bottomEdge = Math.max(bl.y, br.y);
    //
    //     if (bottomEdge - topEdge < MIN_H) {
    //         if (locks.lockTop) {
    //             const target = topEdge + MIN_H;
    //             bl.y = Math.max(bl.y, target);
    //             br.y = Math.max(br.y, target);
    //         } else if (locks.lockBottom) {
    //             const target = bottomEdge - MIN_H;
    //             tl.y = Math.min(tl.y, target);
    //             tr.y = Math.min(tr.y, target);
    //         } else {
    //             const target = topEdge + MIN_H;
    //             bl.y = Math.max(bl.y, target);
    //             br.y = Math.max(br.y, target);
    //         }
    //     }
    //
    //     tl = clampPt(tl);
    //     tr = clampPt(tr);
    //     br = clampPt(br);
    //     bl = clampPt(bl);
    //     return {tl, tr, br, bl};
    // };

    clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    clampPt = (p, w, h) => ({x: this.clamp(p.x, 0, w), y: this.clamp(p.y, 0, h)});
    enforceNoCross = (c, dispW, dispH, locks = {}) => {
        let {tl, tr, br, bl} = c;

        const clampPt = (p) => this.clampPt(p, dispW, dispH);

        tl = clampPt(tl);
        tr = clampPt(tr);
        br = clampPt(br);
        bl = clampPt(bl);

        const fixCrossAxis = () => {
            // אופקי: left edge חייב להיות שמאלי מה-right edge
            let leftEdge = Math.max(tl.x, bl.x);
            let rightEdge = Math.min(tr.x, br.x);
            if (leftEdge > rightEdge) {
                const mid = (leftEdge + rightEdge) / 2;
                const dx = MIN_W / 2;
                // דחוף שמאלה/ימינה סביב ה-mid
                tl.x = Math.min(mid - dx, tl.x);
                bl.x = Math.min(mid - dx, bl.x);
                tr.x = Math.max(mid + dx, tr.x);
                br.x = Math.max(mid + dx, br.x);
            }

            let topEdge = Math.min(tl.y, tr.y);
            let bottomEdge = Math.max(bl.y, br.y);
            if (topEdge > bottomEdge) {
                const mid = (topEdge + bottomEdge) / 2;
                const dy = MIN_H / 2;
                tl.y = Math.min(mid - dy, tl.y);
                tr.y = Math.min(mid - dy, tr.y);
                bl.y = Math.max(mid + dy, bl.y);
                br.y = Math.max(mid + dy, br.y);
            }
        };
        fixCrossAxis();

        tl = clampPt(tl);
        tr = clampPt(tr);
        br = clampPt(br);
        bl = clampPt(bl);

        let leftEdge = Math.max(tl.x, bl.x);
        let rightEdge = Math.min(tr.x, br.x);
        let width = rightEdge - leftEdge;

        if (width < MIN_W) {
            const need = MIN_W - width;

            if (locks.lockLeft && !locks.lockRight) {
                const target = this.clamp(rightEdge + need, 0, dispW);
                const dx = target - rightEdge;
                tr.x = this.clamp(tr.x + dx, 0, dispW);
                br.x = this.clamp(br.x + dx, 0, dispW);
            } else if (locks.lockRight && !locks.lockLeft) {
                const target = this.clamp(leftEdge - need, 0, dispW);
                const dx = target - leftEdge;
                tl.x = this.clamp(tl.x + dx, 0, dispW);
                bl.x = this.clamp(bl.x + dx, 0, dispW);
            } else {
                const half = need / 2;
                const targetL = this.clamp(leftEdge - half, 0, dispW);
                const targetR = this.clamp(rightEdge + half, 0, dispW);
                const dxL = targetL - leftEdge;
                const dxR = targetR - rightEdge;

                tl.x = this.clamp(tl.x + dxL, 0, dispW);
                bl.x = this.clamp(bl.x + dxL, 0, dispW);
                tr.x = this.clamp(tr.x + dxR, 0, dispW);
                br.x = this.clamp(br.x + dxR, 0, dispW);
            }
        }

        let topEdge = Math.min(tl.y, tr.y);
        let bottomEdge = Math.max(bl.y, br.y);
        let height = bottomEdge - topEdge;

        if (height < MIN_H) {
            const need = MIN_H - height;

            if (locks.lockTop && !locks.lockBottom) {
                const target = this.clamp(bottomEdge + need, 0, dispH);
                const dy = target - bottomEdge;
                bl.y = this.clamp(bl.y + dy, 0, dispH);
                br.y = this.clamp(br.y + dy, 0, dispH);
            } else if (locks.lockBottom && !locks.lockTop) {
                const target = this.clamp(topEdge - need, 0, dispH);
                const dy = target - topEdge;
                tl.y = this.clamp(tl.y + dy, 0, dispH);
                tr.y = this.clamp(tr.y + dy, 0, dispH);
            } else {
                const half = need / 2;
                const targetT = this.clamp(topEdge - half, 0, dispH);
                const targetB = this.clamp(bottomEdge + half, 0, dispH);
                const dyT = targetT - topEdge;
                const dyB = targetB - bottomEdge;

                tl.y = this.clamp(tl.y + dyT, 0, dispH);
                tr.y = this.clamp(tr.y + dyT, 0, dispH);
                bl.y = this.clamp(bl.y + dyB, 0, dispH);
                br.y = this.clamp(br.y + dyB, 0, dispH);
            }
        }

        tl = clampPt(tl);
        tr = clampPt(tr);
        br = clampPt(br);
        bl = clampPt(bl);

        return {tl, tr, br, bl};
    };

    pickHandle = (x, y) => {
        const pts = this.getCorners();
        const mids = this.midPoints(pts);
        const cands = [
            {k: 'tl', p: pts.tl}, {k: 'tr', p: pts.tr},
            {k: 'br', p: pts.br}, {k: 'bl', p: pts.bl},
            {k: 'top', p: mids.top}, {k: 'right', p: mids.right},
            {k: 'bottom', p: mids.bottom}, {k: 'left', p: mids.left},
        ];
        let best = null, bestD2 = Infinity;
        for (const c of cands) {
            const d2 = (x - c.p.x) ** 2 + (y - c.p.y) ** 2;
            if (d2 <= HIT_RADIUS ** 2 && d2 < bestD2) {
                best = c.k;
                bestD2 = d2;
            }
        }
        if (!best) {
            for (const c of cands) {
                const d2 = (x - c.p.x) ** 2 + (y - c.p.y) ** 2;
                if (d2 < bestD2) {
                    best = c.k;
                    bestD2 = d2;
                }
            }
        }
        return best;
    };

    midPoints = ({tl, tr, br, bl}) => ({
        top: {x: (tl.x + tr.x) / 2, y: (tl.y + tr.y) / 2},
        right: {x: (tr.x + br.x) / 2, y: (tr.y + br.y) / 2},
        bottom: {x: (br.x + bl.x) / 2, y: (br.y + bl.y) / 2},
        left: {x: (bl.x + tl.x) / 2, y: (bl.y + tl.y) / 2},
    });

    edgeAngleDeg = (p1, p2) => (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;

    edgeUnitNormal = (p1, p2) => {
        const ex = p2.x - p1.x, ey = p2.y - p1.y;
        const len = Math.hypot(ex, ey) || 1;
        return {nx: -ey / len, ny: ex / len};
    };

    dragHandle = (handle, dx, dy) => {
        const s = this._snapshot || this.getCorners();
        const {dispW, dispH} = this.state;
        let {tl, tr, br, bl} = s;
        const clampPt = (p) => this.clampPt(p, dispW, dispH);

        switch (handle) {
            case 'tl': {
                tl = clampPt({x: s.tl.x + dx, y: s.tl.y + dy});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockRight: true, lockBottom: true
                }));
                break;
            }
            case 'tr': {
                tr = clampPt({x: s.tr.x + dx, y: s.tr.y + dy});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockLeft: true, lockBottom: true
                }));
                break;
            }
            case 'br': {
                br = clampPt({x: s.br.x + dx, y: s.br.y + dy});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockLeft: true, lockTop: true
                }));
                break;
            }
            case 'bl': {
                bl = clampPt({x: s.bl.x + dx, y: s.bl.y + dy});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockRight: true, lockTop: true
                }));
                break;
            }

            case 'top': {
                const {nx, ny} = this.edgeUnitNormal(s.tl, s.tr);
                let proj = dx * nx + dy * ny;
                tl = clampPt({x: s.tl.x + nx * proj, y: s.tl.y + ny * proj});
                tr = clampPt({x: s.tr.x + nx * proj, y: s.tr.y + ny * proj});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockBottom: true
                }));
                break;
            }
            case 'right': {
                const {nx, ny} = this.edgeUnitNormal(s.tr, s.br);
                let proj = dx * nx + dy * ny;
                tr = clampPt({x: s.tr.x + nx * proj, y: s.tr.y + ny * proj});
                br = clampPt({x: s.br.x + nx * proj, y: s.br.y + ny * proj});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockLeft: true
                }));
                break;
            }
            case 'bottom': {
                const {nx, ny} = this.edgeUnitNormal(s.br, s.bl);
                let proj = dx * nx + dy * ny;
                br = clampPt({x: s.br.x + nx * proj, y: s.br.y + ny * proj});
                bl = clampPt({x: s.bl.x + nx * proj, y: s.bl.y + ny * proj});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockTop: true
                }));
                break;
            }
            case 'left': {
                const {nx, ny} = this.edgeUnitNormal(s.bl, s.tl);
                let proj = dx * nx + dy * ny;
                bl = clampPt({x: s.bl.x + nx * proj, y: s.bl.y + ny * proj});
                tl = clampPt({x: s.tl.x + nx * proj, y: s.tl.y + ny * proj});
                ({tl, tr, br, bl} = this.enforceNoCross({tl, tr, br, bl}, dispW, dispH, {
                    lockRight: true
                }));
                break;
            }
            default:
                break;
        }

        this.setState({tl, tr, br, bl});
    };

    polygonPoints = () => {
        const {tl, tr, br, bl} = this.state;
        return `${tl.x},${tl.y} ${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}`;
    };

    renderOverlay() {
        const {dispW, dispH, tl, tr, br, bl} = this.state;
        if (!dispW || !dispH || !tl) return null;

        const mids = this.midPoints({tl, tr, br, bl});

        const aTop = this.edgeAngleDeg(tl, tr);
        const aRight = this.edgeAngleDeg(tr, br);
        const aBottom = this.edgeAngleDeg(br, bl);
        const aLeft = this.edgeAngleDeg(bl, tl);

        return (
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                <Svg width={dispW} height={dispH}>
                    <Polygon
                        points={this.polygonPoints()}
                        fill="rgba(17,183,255,0.10)"
                        stroke={STROKE}
                        strokeWidth={STROKE_W}
                    />

                    <Rect x={mids.top.x - MID_LEN / 2} y={mids.top.y - MID_THICK / 2} width={MID_LEN} height={MID_THICK}
                          rx={MID_THICK / 2} ry={MID_THICK / 2} fill="#FFF" stroke={STROKE} strokeWidth={2}
                          transform={`rotate(${aTop} ${mids.top.x} ${mids.top.y})`}/>
                    <Rect x={mids.right.x - MID_LEN / 2} y={mids.right.y - MID_THICK / 2} width={MID_LEN}
                          height={MID_THICK}
                          rx={MID_THICK / 2} ry={MID_THICK / 2} fill="#FFF" stroke={STROKE} strokeWidth={2}
                          transform={`rotate(${aRight} ${mids.right.x} ${mids.right.y})`}/>
                    <Rect x={mids.bottom.x - MID_LEN / 2} y={mids.bottom.y - MID_THICK / 2} width={MID_LEN}
                          height={MID_THICK}
                          rx={MID_THICK / 2} ry={MID_THICK / 2} fill="#FFF" stroke={STROKE} strokeWidth={2}
                          transform={`rotate(${aBottom} ${mids.bottom.x} ${mids.bottom.y})`}/>
                    <Rect x={mids.left.x - MID_LEN / 2} y={mids.left.y - MID_THICK / 2} width={MID_LEN}
                          height={MID_THICK}
                          rx={MID_THICK / 2} ry={MID_THICK / 2} fill="#FFF" stroke={STROKE} strokeWidth={2}
                          transform={`rotate(${aLeft} ${mids.left.x} ${mids.left.y})`}/>

                    <Circle cx={tl.x} cy={tl.y} r={CORNER_R} fill="#FFF" stroke={STROKE} strokeWidth={3}/>
                    <Circle cx={tr.x} cy={tr.y} r={CORNER_R} fill="#FFF" stroke={STROKE} strokeWidth={3}/>
                    <Circle cx={br.x} cy={br.y} r={CORNER_R} fill="#FFF" stroke={STROKE} strokeWidth={3}/>
                    <Circle cx={bl.x} cy={bl.y} r={CORNER_R} fill="#FFF" stroke={STROKE} strokeWidth={3}/>
                </Svg>

                <View style={StyleSheet.absoluteFill} {...this._pan.panHandlers} />
            </View>
        );
    }

    render() {
        // const {imageUri} = this.props;
        const {dispW, dispH, modalAlert} = this.state;

        return (
            <View style={styles.root}>
                <TouchableOpacity
                    hitSlop={{
                        top: 10,
                        bottom: 10,
                        left: 10,
                        right: 10,
                    }}
                    onPress={this.returnToCamera}
                    style={s(this.props).closeCrop}>
                    <Image
                        style={[
                            {
                                alignSelf: 'center',
                                resizeMode: 'contain',
                                width: 11.5,
                                height: 20,
                            },
                        ]}
                        source={require('../../../../../assets/returnToCamera.png')}
                    />
                </TouchableOpacity>
                {dispW > 0 && (
                    <View style={[styles.canvas, {width: dispW, height: dispH}]}>
                        <FastImage
                            style={{width: dispW, height: dispH}}
                            source={{uri: this.state.image, priority: FastImage.priority.high}}
                            // resizeMode={FastImage.resizeMode.stretch}
                            resizeMode={FastImage.resizeMode.contain}
                        />

                        {this.state.newImage === false &&
                            this.state.detectRectangleImage === true && (
                                this.renderOverlay()
                            )}
                    </View>
                )}
                <View
                    style={{
                        flexDirection: 'row-reverse',
                        justifyContent: 'space-between',
                        alignContent: 'flex-start',
                        height: 60,
                        paddingHorizontal: 22.5,
                        paddingTop: 10,
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        left: 0,
                        zIndex: 9999,
                        elevation: 9999,
                    }}>
                    <TouchableOpacity
                        hitSlop={{
                            top: 10,
                            bottom: 10,
                            left: 10,
                            right: 10,
                        }}
                        onPress={this.takeMorePictureFromCrop}
                        style={{
                            width: 40,
                            height: 40,
                            alignItems: 'center',
                            alignContent: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                        }}>
                        <CustomIcon
                            name={'take-again-photo'}
                            size={35}
                            color={'#ffffff'}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            s(this.props).bottomButton,
                            {
                                alignItems: 'center',
                                alignContent: 'center',
                                justifyContent: 'center',
                                flexDirection: 'column',
                                width: 140,
                            },
                        ]}
                        onPress={() => {
                            // this.updateImage(false)
                            this.slideClose();
                        }}>
                        <Text
                            style={{
                                color: '#ffffff',
                                fontSize: sp(17),
                                fontFamily: fonts.regular,
                            }}>
                            המשך ללא חיתוך
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => !this.busy && this.crop(false)}
                        hitSlop={{
                            top: 10,
                            bottom: 10,
                            left: 10,
                            right: 10,
                        }}
                        style={{
                            width: 40,
                            height: 40,
                            alignItems: 'center',
                            alignContent: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            borderRadius: 20,
                            backgroundColor: '#00215c',
                        }}>
                        <CustomIcon
                            style={{
                                transform: [{rotate: '180deg'}],
                                marginRight: 5,
                            }}
                            name={'send-photos'}
                            size={18}
                            color={'#ffffff'}
                        />
                    </TouchableOpacity>
                </View>
                <Modal
                    animationType="none"
                    transparent
                    visible={modalAlert && modalAlert.visible}>
                    <View
                        style={{
                            flex: 1,
                            backgroundColor: 'rgba(0,0,0,0.75)',
                        }}>
                        <View style={modalAlert.styleWrap ? modalAlert.styleWrap : {}}>
                            {modalAlert.children.header}

                            <View
                                style={{
                                    flex: 1,
                                    flexDirection: 'row-reverse',
                                    justifyContent: 'flex-start',
                                    marginTop: 20,
                                }}>
                                {modalAlert.children.body}
                            </View>

                            {modalAlert.children.footer}
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }
}

export default withTranslation()(Crop);

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#000',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: PADDING_V,
    },
    canvas: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});

