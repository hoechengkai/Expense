package com.expense.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.expense.dto.NetChartResponse;
import com.expense.dto.NetPointDTO;
import com.expense.dto.PieChartDTO;
import com.expense.model.TimeRange;
import com.expense.model.TransactionType;
import com.expense.repository.AnalyticRepository;
import com.expense.utils.DateRangeUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AnalyticService {

    private final AnalyticRepository analyticRepository;
    
    public NetChartResponse getNet(String userId, TimeRange range, TransactionType type) {
        LocalDate start = DateRangeUtil.getStart(range);
        LocalDate end = DateRangeUtil.getEnd(range);
        String groupBy = DateRangeUtil.getGroupBy(range);

         String queryType;

        if (type == null) {
            queryType = "NET";
        } else {
            queryType = type.name();
        }

        List<Object[]> raw = analyticRepository.findNet(
                userId,
                queryType,
                start,
                end,
                groupBy
        );

        List<NetPointDTO> data = raw.stream()
                .map(r -> new NetPointDTO(String.valueOf(r[0]), (BigDecimal) r[1]))
                .toList();

        return new NetChartResponse(range, data);
    }

    public List<PieChartDTO> getCategoryBreakdown(String userId, TimeRange range, TransactionType type) {
        LocalDate start = DateRangeUtil.getStart(range);
        LocalDate end = DateRangeUtil.getEnd(range);

        List<Object[]> raw = analyticRepository.findCategoryBreakdown(
                userId,
                type.name(),
                start,
                end
        );

        return raw.stream()
                .map(r -> new PieChartDTO((String) r[0],(BigDecimal) r[1]))
                .toList();
    }
}
