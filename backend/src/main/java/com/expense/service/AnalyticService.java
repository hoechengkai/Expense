package com.expense.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.expense.dto.Summary;
import com.expense.dto.CategorySpendDTO;
import com.expense.dto.InsightsDTO;
import com.expense.dto.NetChartResponse;
import com.expense.dto.NetPointDTO;
import com.expense.dto.PieChartDTO;
import com.expense.model.TimeRange;
import com.expense.model.Transaction;
import com.expense.model.TransactionType;
import com.expense.repository.AnalyticRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AnalyticService {

    private final AnalyticRepository analyticRepository;
    
    public NetChartResponse getSummary(
        String userId,
        TimeRange range,
        Integer month,
        Integer year) {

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

        List<Object[]> raw = analyticRepository.findNetGrouped(
            userId,
            start,
            end
        );

        Map<LocalDate, Summary> map = new HashMap<>();

        for (Object[] row : raw) {

        LocalDate date = (LocalDate) row[0];
        TransactionType type = (TransactionType) row[1];
        BigDecimal amount = (BigDecimal) row[2];

        map.putIfAbsent(date, new Summary());

        Summary summary = map.get(date);

        if (type == TransactionType.INCOME) {
            summary.addIncome(amount);
        } else if (type == TransactionType.EXPENSE) {
            summary.addExpense(amount);
        }
    }

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;

        List<NetPointDTO> graph = new ArrayList<>();

        for (Map.Entry<LocalDate, Summary> entry :
                map.entrySet().stream()
                    .sorted(Map.Entry.comparingByKey())
                    .toList()) {

            LocalDate date = entry.getKey();
            Summary s = entry.getValue();

            totalIncome = totalIncome.add(s.getIncome());
            totalExpense = totalExpense.add(s.getExpense());

            graph.add(new NetPointDTO(
                date,
                s.calculateNet()
            ));
        }

        BigDecimal totalNet = totalIncome.subtract(totalExpense);

        List<InsightsDTO> insights = new ArrayList<>();

        List<CategorySpendDTO> category = analyticRepository.findTopCategories(userId, start, end);
        CategorySpendDTO topCategory = category.isEmpty() ? null : category.get(0);
        insights.add(new InsightsDTO(
            "TOP_CATEGORY",
            "Top Category",
            topCategory != null ? topCategory.category() : null,
            topCategory != null ? topCategory.total() : BigDecimal.ZERO
        ));

        BigDecimal avgSpend;
        if (range == TimeRange.MONTH) {
            // avg per day
            long days = ChronoUnit.DAYS.between(start, end) + 1;
            avgSpend = totalExpense.divide(BigDecimal.valueOf(days), 2, RoundingMode.HALF_UP);
        } else if (range == TimeRange.YEAR) {
            // avg per month
            avgSpend = totalExpense.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
        } else {
            // ALL_TIME: avg per month since first transaction
            long months = ChronoUnit.MONTHS.between(start, end) + 1;
            avgSpend = totalExpense.divide(BigDecimal.valueOf(months), 2, RoundingMode.HALF_UP);
        }
        insights.add(new InsightsDTO(
            "AVG_SPENDING",
            "Avg Spending",
            null,
            avgSpend != null ? avgSpend : BigDecimal.ZERO
        ));

        Long transactionCount = analyticRepository.countTransactions(userId, start, end);
        insights.add(new InsightsDTO(
            "TRANSACTIONS_COUNT",
            "Transactions",
            null,
            new BigDecimal(transactionCount != null ? transactionCount : 0L)
        ));

        Transaction transaction = analyticRepository.findTopByUserIdAndDateBetweenOrderByAmountDesc(userId, start, end);
        insights.add(new InsightsDTO(
            "BIGGEST_SPEND",
            "Biggest Spend",
            transaction != null ? transaction.getTitle() : null,
            transaction != null ? transaction.getAmount() : BigDecimal.ZERO
        ));

        return new NetChartResponse(
            range,
            graph,
            totalNet,
            totalIncome,
            totalExpense,
            insights
        );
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
                type,
                start,
                end
        );
        System.out.println(raw);
        return raw.stream()
                .map(r -> new PieChartDTO(
                        (String) r[0],
                        (BigDecimal) r[1]
                ))
                .toList();
    }
}
