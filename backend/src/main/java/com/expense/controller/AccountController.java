package com.expense.controller;

import com.expense.model.Account;
import com.expense.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    public List<Account> getAll(@RequestHeader("X-User-Id") String userId) {
        return accountService.getAll(userId);
    }

    @PostMapping
    public Account create(
            @RequestBody Account account,
            @RequestHeader("X-User-Id") String userId
    ) {
        return accountService.create(account, userId);
    }
}