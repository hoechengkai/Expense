package com.expense.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InsightsDTO {
    private String type;
    private String title;
    private String label;
    private BigDecimal amount;
}