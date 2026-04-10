/* eslint-disable react/no-unstable-nested-components */
import React, {PureComponent} from 'react';
import {Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import {Divider} from '@rneui/base';
import AppTimezone from '../../utils/appTimezone';
import {CalendarList} from 'react-native-calendars';
import CustomIcon from '../Icons/Fontello';
import {combineStyles as cs, sp} from '../../utils/func';
import {getListOfDatesInterval} from '../../utils/date';
import commonStyles from '../../styles/styles';
import styles, {getCalendarStyles} from './CalendarModalStyles';
import {colors, fonts} from '../../styles/vars';
import {DEFAULT_DATE_FORMAT} from '../../constants/common';
import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {connect} from 'react-redux';

const win = Dimensions.get('window');

const Screen = {
    width: win.width,
    height: win.height - 75,
};

class CalendarSlider extends PureComponent {
    today = AppTimezone.moment().valueOf();

    datePresets = {
        lastMonth: 'lastMonth',
        lastThreeMonths: 'lastThreeMonths',
        lastSixMonths: 'lastSixMonths',
        lastYear: 'lastYear',
        notRepaid: 'notRepaid',
        lastTwoMonths: 'lastTwoMonths',
        lastMonthUntilToday: 'lastMonthUntilToday',
    };

    modalTitle = null;

    constructor(props) {
        super(props);
        const {t, dateFromTimestamp, dateTillTimestamp, minDate} = props;
        this.state = {
            inProgressSnap: false,
            calendarHeight: 0,
            modalWidth: 320,
            isSetDateTill: false,
            pastScrollRange: minDate
                ? Math.round(
                    AppTimezone.moment().diff(
                        AppTimezone.moment(minDate).valueOf(),
                        'months',
                        true,
                    ),
                )
                : 36,
            futureScrollRange: 36,
            maxDate: null,
            currentOpenItemIndex: null,
            dateFromTimestamp,
            dateTillTimestamp,
            ...this.getInitialDatePreset({
                dateFromTimestamp,
                dateTillTimestamp,
            }),
        };

        this.modalTitle = t('bankAccount:calendar');

        this.handleSetDatePreset = this.handleSetDatePreset.bind(this);
        this.handleSelectDay = this.handleSelectDay.bind(this);
        this.handleApplyDates = this.handleApplyDates.bind(this);
        this.handleToggleSetDateMode = this.handleToggleSetDateMode.bind(this);
        this.handleSetModalWidth = this.handleSetModalWidth.bind(this);
        this._deltaY = new Animated.Value(0);
    }

    get markedDates() {
        const {dateFromTimestamp, dateTillTimestamp} = this.state;

        if (!dateTillTimestamp) {
            return {
                [AppTimezone.moment(dateFromTimestamp).format('YYYY-MM-DD')]: {
                    startingDay: true,
                    selected: true,
                    color: colors.blue32,
                },
            };
        }

        const interval = getListOfDatesInterval(
            dateFromTimestamp,
            dateTillTimestamp,
            'days',
        ).reduce((memo, date, i, list) => {
            switch (i) {
                case 0:
                    memo[date] = {
                        startingDay: true,
                        selected: true,
                        color: colors.blue32,
                        fillerColor: colors.blue35,
                    };
                    return memo;
                case list.length - 1:
                    memo[date] = {
                        endingDay: true,
                        selected: true,
                        color: colors.blue32,
                        fillerColor: colors.blue35,
                    };
                    return memo;
                default:
                    memo[date] = {
                        selected: true,
                        color: colors.blue35,
                        textColor: colors.blue8,
                    };
                    return memo;
            }
        }, {});

        const keys = Object.keys(interval);
        if (keys.length === 1) {
            interval[keys[0]].startingDay = false;
        }

        return interval;
    }

    setDatePreset() {
        const {dateFromTimestamp, dateTillTimestamp} = this.state;
        this.setState({
            ...this.getInitialDatePreset({
                dateFromTimestamp,
                dateTillTimestamp,
            }),
        });
    }

    getInitialDatePreset({dateFromTimestamp, dateTillTimestamp}) {
        if (!dateFromTimestamp || !dateTillTimestamp) {
            return {
                isLastMonth: false,
                isLastThreeMonths: false,
                isLastSixMonths: false,
                isLastYear: false,
                isLastTwoMonths: false,
                isLastMonthUntilToday: false,
                isNotRepaid: false,
            };
        }

        return {
            isNotRepaid: false,
            isLastMonth: AppTimezone.moment(dateTillTimestamp)
                .subtract(1, 'month')
                .isSame(dateFromTimestamp, 'day'),
            isLastThreeMonths: AppTimezone.moment(dateTillTimestamp)
                .subtract(3, 'month')
                .isSame(dateFromTimestamp, 'day'),
            isLastSixMonths: AppTimezone.moment(dateTillTimestamp)
                .subtract(6, 'month')
                .isSame(dateFromTimestamp, 'day'),
            isLastYear: AppTimezone.moment(dateTillTimestamp)
                .subtract(1, 'year')
                .isSame(dateFromTimestamp, 'day'),
            isLastTwoMonths: AppTimezone.moment(dateTillTimestamp)
                .subtract(2, 'month')
                .isSame(dateFromTimestamp, 'day'),
            isLastMonthUntilToday: AppTimezone.moment()
                .startOf('month')
                .isSame(dateFromTimestamp, 'day'),
        };
    }

    handleSetDatePreset(preset) {
        return () => {
            const {onSetDates} = this.props;

            switch (preset) {
                case this.datePresets.notRepaid:
                    onSetDates({
                        dateFromTimestamp: null,
                        dateTillTimestamp: null,
                    });
                    break;
                case this.datePresets.lastMonth:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment()
                            .subtract(1, 'month')
                            .valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
                    break;
                case this.datePresets.lastMonthUntilToday:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment().startOf('month').valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
                    break;
                case this.datePresets.lastTwoMonths:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment()
                            .subtract(2, 'month')
                            .valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
                    break;
                case this.datePresets.lastThreeMonths:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment()
                            .subtract(3, 'month')
                            .valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
                    break;
                case this.datePresets.lastSixMonths:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment()
                            .subtract(6, 'month')
                            .valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
                    break;
                case this.datePresets.lastYear:
                    onSetDates({
                        dateFromTimestamp: AppTimezone.moment()
                            .subtract(1, 'year')
                            .valueOf(),
                        dateTillTimestamp: AppTimezone.moment().valueOf(),
                    });
            }
        };
    }

    handleSelectDay({timestamp}) {
        timestamp = new Date(
            AppTimezone.moment(timestamp).format('YYYY-MM-DD'),
        ).getTime();
        setTimeout(() => {
            const {dateFromTimestamp, isSetDateTill} = this.state;

            if (isSetDateTill) {
                if (timestamp >= dateFromTimestamp) {
                    return this.setState(
                        {
                            isSetDateTill: false,
                            dateTillTimestamp: timestamp,
                        },
                        this.setDatePreset,
                    );
                }

                this.setState(
                    {
                        isSetDateTill: true,
                        dateFromTimestamp: timestamp,
                        dateTillTimestamp: null,
                    },
                    this.setDatePreset,
                );
            }

            this.setState(
                {
                    isSetDateTill: true,
                    dateFromTimestamp: timestamp,
                    dateTillTimestamp: null,
                },
                this.setDatePreset,
            );
        }, 0);
    }

    handleSetModalWidth(e) {
        this.setState({modalWidth: e.nativeEvent.layout.width});
    }

    handleToggleSetDateMode() {
        this.setState({ isSetDateTill: !this.state.isSetDateTill });
    }

    handleApplyDates() {
        const {dateFromTimestamp, dateTillTimestamp} = this.state;
        if (!dateFromTimestamp || !dateTillTimestamp) {
            return;
        }
        return this.props.onSetDates({
            dateFromTimestamp,
            dateTillTimestamp,
        });
    }

    componentDidUpdate(prevProps) {
        if (
            this.props &&
            this.props.isOpen &&
            this.props.isOpen !== prevProps.isOpen
        ) {
            if (this.listRef && this.listRef.snapToIndex) {
                this.listRef.snapToIndex(0);
            }
        }
        if (
            this.props &&
            this.props.isOpen === false &&
            this.props.isOpen !== prevProps.isOpen
        ) {
            if (this.listRef && this.listRef.close) {
                this.listRef.close();
            }
        }
    }

    componentDidMount() {
    }

    closeSheet = () => {
        if (this.listRef && this.listRef.snapToIndex) {
            this.listRef.close();
        }
    };

    onDrawerSnap = states => {
        const index = states;
        // console.log('index---', index)
        if (index === 0) {
            // this.props.dispatch(setOpenedBottomSheet(true));
            // console.log('Top')
            this.setState({
                currentOpenItemIndex: 'Top',
            });
        } else if (index === 1) {
            // console.log('Middle')
            // this.props.dispatch(setOpenedBottomSheet(true));
            this.setState({
                currentOpenItemIndex: 'Middle',
            });
        } else if (index === -1) {
            // console.log('Close')
            // this.props.dispatch(setOpenedBottomSheet(false));
            this.setState({
                currentOpenItemIndex: null,
            });
            this.props.closeCalendarSheet();
        }
    };
    handleSetRef = ref => {
        this.listRef = ref;
    };
    setCalendarHeight = (e) => {
        const h = e?.nativeEvent?.layout?.height || 0;
        if (h && h !== this.state.calendarHeight) {
            this.setState({calendarHeight: h});
        }
    };

    render() {
        const {
            maxDate,
            isSetDateTill,
            pastScrollRange,
            futureScrollRange,
            dateFromTimestamp,
            dateTillTimestamp,
            calendarHeight,
        } = this.state;
        const {t, isRtl, minDate, isOpen} = this.props;
        return (
            <BottomSheet
                enableContentPanningGesture={false}
                ref={this.handleSetRef}
                index={-1}
                use="spring"
                animationConfigs={{
                    damping: 80,
                    overshootClamping: true,
                    restDisplacementThreshold: 0.1,
                    restSpeedThreshold: 0.1,
                    stiffness: 500,
                }}
                snapPoints={[500, Screen.height - 70]}
                onChange={this.onDrawerSnap}
                enablePanDownToClose
                backdropComponent={(props) => (
                    <BottomSheetBackdrop {...props}
                                         appearsOnIndex={0}
                                         disappearsOnIndex={-1} opacity={0.8}
                                         pressBehavior={'close'}/>
                )}
                enableDynamicSizing={false}
            >
                <BottomSheetView style={[styles.panel, {flex: 1}]}>
                    <View style={__inlineStyles.s1dldhhn}>
                        <View
                            style={__inlineStyles.s19r8wqp}>
                            <View
                                style={__inlineStyles.s1mhdt71}
                                onLayout={this.handleSetModalWidth}>
                                <TouchableOpacity onPress={this.handleApplyDates}>
                                    <Text
                                        style={{
                                            fontSize: sp(15),
                                            color: '#2aa1d9',
                                            fontFamily: fonts.regular,
                                        }}>
                                        שמירה
                                    </Text>
                                </TouchableOpacity>

                                <Text
                                    style={{
                                        fontSize: sp(16),
                                        color: '#022258',
                                        fontFamily: fonts.regular,
                                        textAlign: 'center',
                                    }}>
                                    {'סינון לפי תאריך '}
                                    {isOpen === 'SendDate' ? 'שליחה' : 'מסמך'}
                                </Text>

                                <TouchableOpacity onPress={this.closeSheet}>
                                    <Text
                                        style={{
                                            fontSize: sp(15),
                                            color: '#2aa1d9',
                                            fontFamily: fonts.regular,
                                        }}>
                                        ביטול
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <View
                                style={cs(
                                    isRtl,
                                    styles.calendarDatesWrapper,
                                    commonStyles.rowReverse,
                                )}>
                                <TouchableOpacity
                                    style={cs(
                                        !isSetDateTill,
                                        styles.calendarDateBtn,
                                        styles.calendarDateBtnActive,
                                    )}
                                    onPress={isSetDateTill ? this.handleToggleSetDateMode : null}>
                                    <Text
                                        style={cs(
                                            !isSetDateTill,
                                            styles.calendarDateBtnLabelText,
                                            styles.calendarDateBtnLabelTextActive,
                                        )}>
                                        {t('bankAccount:from')}
                                    </Text>
                                    <Text
                                        style={cs(
                                            !isSetDateTill,
                                            styles.calendarDateBtnText,
                                            styles.calendarDateBtnActiveText,
                                        )}>
                                        {dateFromTimestamp
                                            ? AppTimezone.moment(dateFromTimestamp).format(
                                                DEFAULT_DATE_FORMAT,
                                            )
                                            : '-'}
                                    </Text>
                                </TouchableOpacity>

                                <CustomIcon
                                    name="calendar"
                                    size={23}
                                    color={colors.blue7}
                                    style={styles.calendarDatesIcon}
                                />

                                <TouchableOpacity
                                    style={cs(
                                        isSetDateTill,
                                        styles.calendarDateBtn,
                                        styles.calendarDateBtnActive,
                                    )}
                                    onPress={
                                        !isSetDateTill ? this.handleToggleSetDateMode : null
                                    }>
                                    <Text
                                        style={cs(
                                            isSetDateTill,
                                            styles.calendarDateBtnLabelText,
                                            styles.calendarDateBtnLabelTextActive,
                                        )}>
                                        {t('bankAccount:until')}
                                    </Text>
                                    <Text
                                        style={cs(
                                            isSetDateTill,
                                            styles.calendarDateBtnText,
                                            styles.calendarDateBtnActiveText,
                                        )}>
                                        {dateTillTimestamp
                                            ? AppTimezone.moment(dateTillTimestamp).format(
                                                DEFAULT_DATE_FORMAT,
                                            )
                                            : '-'}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <Divider style={styles.calendarDatesDivider}/>

                            <View
                                onLayout={this.setCalendarHeight}
                                style={{flex: 1}}
                                contentContainerStyle={{paddingVertical: 8}}  // בלי flex:1 כאן
                                showsVerticalScrollIndicator
                            >
                                <CalendarList
                                    style={{height: calendarHeight}}
                                    scrollEnabled={true}
                                    removeClippedSubviews={false}
                                    nestedScrollEnabled
                                    showsVerticalScrollIndicator
                                    renderHeader={date => {
                                        const header = date.toString('MMMM yyyy');
                                        const [month, year] = header.split(' ');
                                        const textStyle = {
                                            color: colors.blue8,
                                            fontFamily: fonts.regular,
                                            margin: 0,
                                            textAlign: 'center',
                                        };
                                        return (
                                            <View style={__inlineStyles.spqywei}>
                                                <Text style={{fontSize: sp(31), ...textStyle}}>{month}</Text>
                                                <Text style={{fontSize: sp(12), ...textStyle}}>{year}</Text>
                                            </View>
                                        );
                                    }}
                                    current={AppTimezone.moment().format('YYYY-MM-DD')}
                                    pastScrollRange={pastScrollRange}
                                    futureScrollRange={futureScrollRange}
                                    minDate={minDate ? AppTimezone.moment(minDate).format('YYYY-MM-DD') : null}
                                    maxDate={maxDate ? AppTimezone.moment(maxDate).format('YYYY-MM-DD') : null}
                                    calendarWidth={Screen.width - 10}
                                    markingType="period"
                                    markedDates={this.markedDates}
                                    onDayPress={this.handleSelectDay}
                                    theme={getCalendarStyles(isRtl)}
                                />
                            </View>

                        </View>

                    </View>
                </BottomSheetView>
            </BottomSheet>
        );
    }
}


const __inlineStyles = StyleSheet.create({
    s1dgmtjr: {zIndex: 999},
    s1dldhhn: {left: 0, right: 0, height: Screen.height - 90, flex: 1},
    s19r8wqp: {
        left: 0,
        right: 0,
        height: Screen.height - 90,
    },
    s1mhdt71: {
        marginBottom: 20,
        height: 35,
        marginHorizontal: 15,
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    spqywei: {
        flexDirection: 'column',
        width: '100%',
        justifyContent: 'center',
        marginBottom: 5,
    }
});

export default connect()(CalendarSlider);
