package com.expense.repository;

import com.expense.model.Transaction;
import com.expense.model.User;

import java.time.LocalDate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, String> {
    Page<Transaction> findByUserOrderByDateDesc(User user, Pageable pageable);
    Page<Transaction> findByUserAndDateBetweenOrderByDateDesc(
            User user,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable
    );
}