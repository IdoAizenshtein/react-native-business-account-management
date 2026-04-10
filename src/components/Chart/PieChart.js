import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Pie, PolarChart} from 'victory-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {FillType, Path, Skia, useFont} from '@shopify/react-native-skia';
import {TextPieCenter} from './TextPieCenter';
import FONT_HE_PATH from '../../../assets/fonts/Assistant-Regular.ttf';


const __inlineStyles = StyleSheet.create({
    sr6uo4u: {
        flexDirection: 'column',
        alignSelf: 'center',
        justifyContent: 'center',
        flex: 1,
        alignItems: 'center',
        alignContent: 'center',
        position: 'relative',
        marginTop: 20,
    },
});

export default function PieChart({
                                     title,
                                     keys,
                                     colors,
                                     values,
                                     press,
                                     currentOpenItemIndex,
                                 }) {
    const sizeOuter = 180;
    const outerRadius = 90;
    const outerInnerRadius = 45;

    const sizeInner = 88;
    const innerRadius = 40;

    const baseBg = title?.income ? '#e6f5ed' : '#fcf1f2';
    const bump = 8; // הבלטה החוצה כשמסומן
    const outerTopOffset = 2.5; // היסטה אנכית קלה כפי שהיה בקוד
    const outerContainerSize = sizeOuter + bump * 2; // קנבס מוגדל כדי שלא ייחתך

    const font = useFont(FONT_HE_PATH, 14);

    const [selectedIndex, setSelectedIndex] = useState(
        typeof currentOpenItemIndex === 'number' ? currentOpenItemIndex : null
    );

    useEffect(() => {
        if (typeof currentOpenItemIndex === 'number') {
            setSelectedIndex(currentOpenItemIndex);
        }
    }, [currentOpenItemIndex]);

    const data = useMemo(() => {
        return keys.map((key, index) => {
            const isActive = selectedIndex === index;
            return {
                label: String(index),
                idx: key.idx,
                y: values[index],
                color: isActive ? colors[index] : baseBg,
                prc: key.prc,
            };
        });
    }, [keys, values, colors, selectedIndex, baseBg]);

    const onTapOuter = useCallback(
        (x, y) => {
            const total = values.reduce((s, v) => s + Number(v || 0), 0);
            if (total <= 0) return;

            const cx = outerContainerSize / 2;
            const cy = outerContainerSize / 2;
            const dx = x - cx;
            const dy = y - cy;
            const r = Math.hypot(dx, dy);

            if (r < outerInnerRadius || r > outerRadius) return;

            let ang = Math.atan2(dy, dx) * (180 / Math.PI);
            if (ang < 0) ang += 360;

            let start = 0;
            for (let i = 0; i < values.length; i++) {
                const sweep = (Number(values[i] || 0) / total) * 360;
                const end = start + sweep;
                if (ang >= start && ang < end) {
                    const nextIndex = selectedIndex === i ? null : i; // toggle
                    setSelectedIndex(nextIndex);
                    if (typeof press === 'function') {
                        press(!!title?.income, nextIndex === null ? null : data[i].idx);
                    }
                    break;
                }
                start = end;
            }
        },
        [values, data, press, title?.income, selectedIndex, outerContainerSize]
    );

    const tap = useMemo(() => {
        return Gesture.Tap()
            .onEnd((e) => {
                onTapOuter(e.x, e.y);
            })
            .runOnJS(true);
    }, [onTapOuter]);

    if (!font) return null;

    return (
        <View style={[__inlineStyles.sr6uo4u, {height: sizeOuter, width: sizeOuter}]}>
            <TextPieCenter selectedSlice={title}/>
            <View style={{
                zIndex: 2,
                top: outerTopOffset - bump,
                left: -bump,
                height: outerContainerSize,
                width: outerContainerSize,
                position: 'absolute'
            }}>
                <PolarChart
                    data={data}
                    labelKey="label"
                    valueKey="y"
                    colorKey="color"
                    containerStyle={{width: outerContainerSize, height: outerContainerSize, flex: 0}}
                >
                    <Pie.Chart innerRadius={outerInnerRadius} size={sizeOuter}>
                        {({slice}) => {
                            const idx = parseInt(slice.label, 10);
                            const isActive = selectedIndex === idx;
                            const prc = data[idx].prc;
                            const text = prc > 5 ? `${prc}%` : '';
                            const textColor = isActive ? '#ffffff' : '#0f3860';

                            let bumpPath = null;
                            if (isActive) {
                                const outerR = slice.radius + bump;
                                const innerR = slice.innerRadius;
                                const p = Skia.Path.Make();
                                p.arcToOval(
                                    Skia.XYWHRect(
                                        slice.center.x - outerR,
                                        slice.center.y - outerR,
                                        outerR * 2,
                                        outerR * 2
                                    ),
                                    slice.startAngle,
                                    slice.endAngle - slice.startAngle,
                                    false
                                );
                                if (slice.sliceIsEntireCircle) {
                                    p.addOval(
                                        Skia.XYWHRect(
                                            slice.center.x - outerR,
                                            slice.center.y - outerR,
                                            outerR * 2,
                                            outerR * 2
                                        )
                                    );
                                }
                                if (innerR > 0) {
                                    if (slice.sliceIsEntireCircle) {
                                        p.addOval(
                                            Skia.XYWHRect(
                                                slice.center.x - innerR,
                                                slice.center.y - innerR,
                                                innerR * 2,
                                                innerR * 2
                                            )
                                        );
                                        p.setFillType(FillType.EvenOdd);
                                    } else {
                                        p.arcToOval(
                                            Skia.XYWHRect(
                                                slice.center.x - innerR,
                                                slice.center.y - innerR,
                                                innerR * 2,
                                                innerR * 2
                                            ),
                                            slice.endAngle,
                                            slice.startAngle - slice.endAngle,
                                            false
                                        );
                                    }
                                } else {
                                    p.lineTo(slice.center.x, slice.center.y);
                                }
                                bumpPath = p;
                            }

                            return (
                                <>
                                    <Pie.Slice/>
                                    {bumpPath ? <Path path={bumpPath} style="fill" color={colors[idx]}/> : null}
                                    <Pie.SliceAngularInset
                                        angularInset={{angularStrokeWidth: 2, angularStrokeColor: '#ffffff'}}
                                    />
                                    {text ? (
                                        <Pie.Label font={font} text={text} color={textColor} radiusOffset={0.7}/>
                                    ) : null}
                                </>
                            );
                        }}
                    </Pie.Chart>
                </PolarChart>
            </View>

            {/* טבעת פנימית - ממורכזת מול החיצונית */}
            <View
                style={{
                    zIndex: 10,
                    top: (sizeOuter - sizeInner) / 2 + outerTopOffset,
                    position: 'absolute',
                    left: (sizeOuter - sizeInner) / 2,
                    width: sizeInner,
                    height: sizeInner,
                }}
            >
                <PolarChart
                    data={data.map((d, i) => ({label: String(i), y: d.y, color: colors[i]}))}
                    labelKey="label"
                    valueKey="y"
                    colorKey="color"
                    containerStyle={{width: sizeInner, height: sizeInner, flex: 0}}
                >
                    <Pie.Chart innerRadius={innerRadius} size={sizeInner}>
                        {() => <Pie.Slice/>}
                    </Pie.Chart>
                </PolarChart>
            </View>

            {/* שכבת Tap בגודל הקנבס המוגדל (ממוקמת כמו החיצונית) */}
            <GestureDetector gesture={tap}>
                <View style={{
                    zIndex: 20,
                    top: outerTopOffset - bump,
                    left: -bump,
                    position: 'absolute',
                    width: outerContainerSize,
                    height: outerContainerSize,
                    backgroundColor: 'transparent'
                }}/>
            </GestureDetector>
        </View>
    );
}