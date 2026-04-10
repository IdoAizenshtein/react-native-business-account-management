import React, {PureComponent, useMemo} from 'react';
import {CartesianChart, Line} from 'victory-native';
import {useFont} from '@shopify/react-native-skia';
import FONT_HE from '../../../assets/fonts/Assistant-Regular.ttf';

function buildFixedTicks(min, max, count) {
    const step = (max - min) / Math.max(1, (count - 1));
    return Array.from({length: count}, (_, i) => min + i * step);
}

class ChartInnerClass extends PureComponent {
    render() {
        const {
            data, xKey, yKeys,
            yDomain, xTicks, colors, sp, isSingleMonth,
            xTickFormat, checkIfK, chartPadding,
            fontY, font10, font12,
        } = this.props;

        const xFont = isSingleMonth ? font10 : font12;
        const haveFonts = Boolean(fontY && xFont);
        console.log('haveFonts', haveFonts);
        const yTicks = buildFixedTicks(yDomain[0], yDomain[1], 6);


        return (
            <CartesianChart
                data={data}
                xKey={xKey}
                yKeys={yKeys}
                xAxis={{
                    tickCount: xTicks.length,
                    tickValues: xTicks,
                    lineColor: 'transparent',
                    gridColor: 'transparent',
                    labelColor: colors.blue32,
                    font: xFont || undefined,
                    formatXLabel: (t) => String(xTickFormat(t) ?? ''),
                }}
                yAxis={[{
                    tickCount: yTicks.length,
                    tickValues: yTicks,
                    yKeys,
                    lineColor: colors.blue32,
                    gridColor: '#e5e7eb',
                    labelColor: colors.blue32,
                    font: fontY || undefined,
                    formatYLabel: (t) => String(checkIfK(Number(t)) ?? ''),
                }]}
                chartPadding={chartPadding}
            >
                {({points}) => (
                    <>
                        {points.blue && <Line points={points.blue} color="blue" strokeWidth={1}/>}
                        {points.red && <Line points={points.red} color="red" strokeWidth={1}/>}
                    </>
                )}
            </CartesianChart>
        );
    }
}

export default function ChartInner(props) {
    const {isSingleMonth} = props;
    const fontY = useFont(FONT_HE, 12);
    const font10 = useFont(FONT_HE, 10);
    const font12 = useFont(FONT_HE, 12);

    const xFont = useMemo(() => (isSingleMonth ? font10 : font12), [isSingleMonth, font10, font12]);

    return (
        <ChartInnerClass
            {...props}
            fontY={fontY ?? null}
            font10={font10 ?? null}
            font12={font12 ?? null}
            xFont={xFont ?? null}
        />
    );
}
