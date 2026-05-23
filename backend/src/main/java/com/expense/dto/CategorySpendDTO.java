package com.expense.dto;

import java.math.BigDecimal;

public record CategorySpendDTO (
    String category,
    BigDecimal total
) {}