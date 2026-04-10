import React, {PureComponent} from 'react';
import {Dimensions, StyleSheet, View} from 'react-native';
import ChartInner from './CartesianChart';
import {IS_IOS} from '../../constants/common';
import {LocaleConfig} from 'react-native-calendars';
import Loader from "../Loader/Loader";

// function getScreenWH() {
//     const {width: w, height: h} = Dimensions.get('window');
//     return {sw: Math.max(1, Math.floor(w)) - 30, sh: Math.max(1, Math.floor(h)) - 150};
// }

const {width: W, height: H} = Dimensions.get("window");
const tx = (W - H) / 2;
const ty = (H - W) / 2;
const __inlineStyles = StyleSheet.create({
    smnthc: {
        flex: 1,
        backgroundColor: '#ffffff',
        position: "relative",
    },
    sc62x7i: {width: W, height: H},
    s1ox2f30: {width: H, height: W}
});
export default class RotatedChartBlock extends PureComponent {
    constructor(props) {
        super(props);
        // const {sw, sh} = getScreenWH();
        // sw, sh,
        this.state = {isReady: false, width: 0, height: 0};
        // this._dimSub = null;
    }

    componentDidMount() {
        // this._dimSub = Dimensions.addEventListener('change', () => {
        //     const {sw, sh} = getScreenWH();
        //     if (sw !== this.state.sw || sh !== this.state.sh) {
        //         this.setState({sw, sh});
        //     }
        // });
        this.setState({
            isReady: true,
        });
    }

    componentWillUnmount() {
        // this._dimSub?.remove?.();
    }


    render() {
        const {
            bankTransGraphZchut = [],
            bankTransGraphHova = [],
            monthYear = [],
            datesGraphList = [],
            colors, sp, checkIfK,
            isOnlyZchut,
        } = this.props;

        const toXY = (arr) => arr.map((y, i) => ({x: i, y: Number(y) || 0}));

        const dataBlue = toXY(bankTransGraphZchut);
        const dataRed = isOnlyZchut ? [] : toXY(bankTransGraphHova);
        const xCount = Math.max(dataBlue.length, dataRed.length);

        const yKeysArr = isOnlyZchut ? ['blue'] : ['blue', 'red'];

        const maxPos = Math.max(0, ...bankTransGraphZchut, 0);
        const minNeg = isOnlyZchut ? null : Math.min(0, ...bankTransGraphHova, 0);
        const maxAbs = isOnlyZchut ? maxPos || 1 : Math.max(maxPos, Math.abs(minNeg)) || 1;

        const isSingleMonth = Array.isArray(monthYear) && monthYear.filter(x => x && x !== '').length === 1;
        const xTickValues = Array.from({length: xCount}, (_, i) => i);
        const xTickFormat = x => {
            if (isSingleMonth) {
                const v = datesGraphList[x];
                const dd = v ? Number(String(v).split('/')[0]) : '';
                return String(dd);
            } else {
                const s = String(monthYear[x] || '');
                if (!s) return '';
                const [mm, yyyy] = s.split('/');
                const arr = (LocaleConfig?.locales?.he?.monthNamesShort) || [];
                const monHeb = arr[Number(mm) - 1] || mm;
                return IS_IOS
                    ? `${monHeb} ${yyyy}`
                    : `${yyyy} ${Array.from(monHeb).reverse().join('')}`;
            }
        };
        const chartData = Array.from({length: xCount}, (_, i) => (
            isOnlyZchut ? {
                x: i,
                blue: bankTransGraphZchut[i] ?? 0,
            } : {
                x: i,
                blue: bankTransGraphZchut[i] ?? 0,
                red: bankTransGraphHova[i] ?? 0,
            }
        ));

        const {isReady} = this.state;
        // sw, sh,
        // const elementHeight = sw;
        // const elementWidth = sh;

        if (!isReady) {
            return <Loader overlay isDefault/>;
        }
        return (
            <View style={__inlineStyles.smnthc}>
                <View style={__inlineStyles.sc62x7i}>
                    <View
                        renderToHardwareTextureAndroid
                  collapsable={false}
                  needsOffscreenAlphaCompositing
                        style={{
                            width: H,
                            height: W,
                            transform: [
                                {translateX: tx},
                                {translateY: ty},
                                {rotate: '90deg'},
                            ],
                        }}>
                        <View style={__inlineStyles.s1ox2f30}>
                            <ChartInner
                                data={chartData}
                                xKey="x"
                                yKeys={yKeysArr}
                                yDomain={[-maxAbs, maxAbs]}
                                xTicks={xTickValues}
                                colors={colors}
                                sp={sp}
                                isSingleMonth={isSingleMonth}
                                xTickFormat={xTickFormat}
                                checkIfK={checkIfK}
                                chartPadding={{left: 12, right: 12, top: 12, bottom: 12}}
                            />
                        </View>
                    </View>
                </View>
            </View>
            // <View style={{marginTop: 230, width: elementWidth, height: elementHeight, overflow: 'visible'}}
            //       needsOffscreenAlphaCompositing
            //       collapsable={false}
            // >
            //
            //     <View
            //         style={{
            //             width: elementWidth,
            //             height: elementHeight,
            //             transform: [
            //                 {rotate: '90deg'},
            //             ],
            //             overflow: 'visible',
            //             renderToHardwareTextureAndroid: true,
            //         }}
            //         collapsable={false}
            //         renderToHardwareTextureAndroid
            //         needsOffscreenAlphaCompositing
            //     >
            //         <ChartInner
            //             data={chartData}
            //             xKey="x"
            //             yKeys={yKeysArr}
            //             yDomain={[-maxAbs, maxAbs]}
            //             xTicks={xTickValues}
            //             colors={colors}
            //             sp={sp}
            //             isSingleMonth={isSingleMonth}
            //             xTickFormat={xTickFormat}
            //             checkIfK={checkIfK}
            //             chartPadding={{left: 8, right: 8, top: 8, bottom: 8}}
            //         />
            //     </View>
            // </View>
        );
    }
}