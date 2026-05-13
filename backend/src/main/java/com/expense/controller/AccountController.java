package com.expense.controller;

import com.expense.model.Account;
import com.expense.service.AccountService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    public List<Account> getAll(HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return accountService.getAll(userId);
    }

    @PostMapping
    public Account create(@RequestBody Account account, HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return accountService.create(account, userId);
    }
}