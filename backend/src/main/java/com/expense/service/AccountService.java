package com.expense.service;

import com.expense.exception.UserNotFoundException;
import com.expense.model.Account;
import com.expense.model.User;
import com.expense.repository.AccountRepository;
import com.expense.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public List<Account> getAll(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        log.info("Fetching accounts for user: {}", user.getId());
        return accountRepository.findByUser(user);
    }

    public Account create(Account account, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        log.info("Creating account for user: {}", user.getId());
        account.setUser(user);
        return accountRepository.save(account);
    }
}