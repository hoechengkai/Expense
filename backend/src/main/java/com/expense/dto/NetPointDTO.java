package com.expense.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class NetPointDTO {
    private LocalDate date;
    private BigDecimal value;
}
