package com.expense.controller;

import com.expense.dto.TransactionPageResponse;
import com.expense.model.Transaction;
import com.expense.service.TransactionService;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public TransactionPageResponse getAll(
            @RequestHeader("X-User-Id") String userId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return transactionService.getAll(userId, startDate, endDate, page, size);
    }

    @PostMapping
    public Transaction create(@RequestBody Transaction transaction, @RequestHeader("X-User-Id") String userId) {
        return transactionService.create(transaction, userId);
    }

    @GetMapping("/{id}")
    public Transaction getById(@PathVariable String id, @RequestHeader("X-User-Id") String userId) {
        return transactionService.getById(id, userId);
    }

    @PutMapping("/{id}")
    public Transaction update(@PathVariable String id, @RequestBody Transaction transaction, 
        @RequestHeader("X-User-Id") String userId) {
        return transactionService.update(id, transaction, userId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id, @RequestHeader("X-User-Id") String userId) {
        transactionService.delete(id, userId);
    }
}