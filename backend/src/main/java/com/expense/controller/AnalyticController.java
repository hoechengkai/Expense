package com.expense.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.expense.dto.NetChartResponse;
import com.expense.dto.PieChartDTO;
import com.expense.model.TimeRange;
import com.expense.model.TransactionType;
import com.expense.service.AnalyticService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticController {

    private final AnalyticService analyticService;

    @GetMapping("/summary")
    public NetChartResponse getSummary(@RequestHeader("X-User-Id") String userId,
                                @RequestParam TimeRange range,
                                @RequestParam(required = false) Integer month,
                                @RequestParam(required = false) Integer year) {
        return analyticService.getSummary(userId, range, month, year);
    }

    @GetMapping("/category")
    public List<PieChartDTO> getPie(@RequestHeader("X-User-Id") String userId,
                                @RequestParam TimeRange range,
                                @RequestParam(required = false) Integer month,
                                @RequestParam(required = false) Integer year,
                                @RequestParam TransactionType type) {
        return analyticService.getCategoryBreakdown(userId, range, month, year, type);
    }
}
