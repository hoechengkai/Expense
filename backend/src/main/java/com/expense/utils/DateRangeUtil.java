package com.expense.utils;

import java.time.LocalDate;

import com.expense.model.TimeRange;

public class DateRangeUtil {

    public static LocalDate getStart(TimeRange range) {
        return switch (range) {
            case MONTH -> LocalDate.now().withDayOfMonth(1);
            case YEAR -> LocalDate.now().withDayOfYear(1);
            case ALL_TIME -> null;
        };
    }

    public static LocalDate getEnd(TimeRange range) {
        return range == TimeRange.ALL_TIME ? null : LocalDate.now();
    }

    public static String getGroupBy(TimeRange range) {
        return switch (range) {
            case MONTH -> "day";
            case YEAR -> "month";
            case ALL_TIME -> "year";
        };
    }
}