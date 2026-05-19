package com.expense.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class NetPointDTO {
    private String label;
    private BigDecimal value;
}
