package com.expense.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PieChartDTO {
    private String category;
    private BigDecimal value;
}
