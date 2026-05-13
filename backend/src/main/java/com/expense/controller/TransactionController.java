package com.expense.controller;

import com.expense.model.Transaction;
import com.expense.service.TransactionService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public List<Transaction> getAll(HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return transactionService.getAll(userId);
    }

    @PostMapping
    public Transaction create(@RequestBody Transaction transaction, HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return transactionService.create(transaction, userId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id, HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        transactionService.delete(id, userId);
    }
}