package com.expense.dto;

import java.math.BigDecimal;

import lombok.Getter;

@Getter
public class Summary {
    private BigDecimal income = BigDecimal.ZERO;
    private BigDecimal expense = BigDecimal.ZERO;

    public void addIncome(BigDecimal amount) {
        income = income.add(amount);
    }

    public void addExpense(BigDecimal amount) {
        expense = expense.add(amount);
    }

    public BigDecimal calculateNet() {
        return income.subtract(expense);
    }
}