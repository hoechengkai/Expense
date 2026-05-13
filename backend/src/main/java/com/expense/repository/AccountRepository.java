package com.expense.repository;

import com.expense.model.Account;
import com.expense.model.User;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, String> {
    List<Account> findByUser(User user);
}