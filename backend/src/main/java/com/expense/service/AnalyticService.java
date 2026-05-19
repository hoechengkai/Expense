package com.expense.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;

import com.expense.dto.NetChartResponse;
import com.expense.dto.NetPointDTO;
import com.expense.dto.PieChartDTO;
import com.expense.model.TimeRange;
import com.expense.model.TransactionType;
import com.expense.repository.AnalyticRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AnalyticService {

    private final AnalyticRepository analyticRepository;
    
    public NetChartResponse getNet(
        String userId,
        TimeRange range,
        Integer month,
        Integer year,
        TransactionType type) {

        LocalDate start;
        LocalDate end;

        if (range == TimeRange.MONTH) {

            YearMonth ym;

        if (month == null || year == null) {
                ym = YearMonth.now();
            } else {
                ym = YearMonth.of(year, month);
            }
            start = ym.atDay(1);
            end = ym.atEndOfMonth();
        } else if (range == TimeRange.YEAR) {
            int y = (year == null) ? LocalDate.now().getYear() : year;
            start = LocalDate.of(y, 1, 1);
            end = LocalDate.of(y, 12, 31);
        } else {
            start = LocalDate.of(1970, 1, 1);
            end = LocalDate.now();
        }

        String queryType = (type == null) ? "NET" : type.name();

        List<Object[]> raw = analyticRepository.findNetRaw(
                userId,
                queryType,
                start,
                end
        );

        List<NetPointDTO> data = raw.stream()
            .map(r -> new NetPointDTO(
                (LocalDate) r[0],
                (BigDecimal) r[1]
            ))
            .toList();

        return new NetChartResponse(range, data);
    }

    public List<PieChartDTO> getCategoryBreakdown(
        String userId,
        TimeRange range,
        Integer month,
        Integer year,
        TransactionType type) {

        LocalDate start;
        LocalDate end;

        if (range == TimeRange.MONTH) {

            YearMonth ym;

            if (month == null || year == null) {
                ym = YearMonth.now();
            } else {
                ym = YearMonth.of(year, month);
            }
            start = ym.atDay(1);
            end = ym.atEndOfMonth();
        } else if (range == TimeRange.YEAR) {
            int y = (year == null) ? LocalDate.now().getYear() : year;
            start = LocalDate.of(y, 1, 1);
            end = LocalDate.of(y, 12, 31);
        } else {
            start = LocalDate.of(1970, 1, 1);
            end = LocalDate.now();
        }

        List<Object[]> raw = analyticRepository.findCategoryBreakdown(
                userId,
                type.name(),
                start,
                end
        );

        return raw.stream()
                .map(r -> new PieChartDTO(
                        (String) r[0],
                        (BigDecimal) r[1]
                ))
                .toList();
    }
}
