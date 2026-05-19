package com.expense.dto;

import java.util.List;

import com.expense.model.Transaction;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TransactionPageResponse {
    private List<Transaction> data;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
}