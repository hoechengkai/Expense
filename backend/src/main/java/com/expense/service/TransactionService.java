package com.expense.service;

import com.expense.dto.TransactionPageResponse;
import com.expense.exception.InvalidCredentialsException;
import com.expense.exception.MissingFieldException;
import com.expense.exception.TransactionNotFoundException;
import com.expense.exception.UserNotFoundException;
import com.expense.model.Transaction;
import com.expense.model.User;
import com.expense.repository.TransactionRepository;
import com.expense.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionPageResponse getAll(String userId, LocalDate startDate,
        LocalDate endDate, int page, int size) {
        Page<Transaction> result;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        Pageable pageable = PageRequest.of(page, size);
        if (startDate == null && endDate == null) {
            log.info("Fetching paginated transactions for user: {}", userId);
            result = transactionRepository.findByUserOrderByDateDesc(user, pageable);
            return new TransactionPageResponse(
                result.getContent(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
        }
        if (startDate == null || endDate == null) {
            throw new MissingFieldException("Both startDate and endDate required");
        }
        if (startDate.isAfter(endDate)) {
            throw new MissingFieldException("Invalid date range");
        }
        log.info("Fetching paginated transactions for user {} between {} and {}",
                userId, startDate, endDate);
        result = transactionRepository.findByUserAndDateBetweenOrderByDateDesc(
                user, startDate, endDate, pageable);
        
        return new TransactionPageResponse(
            result.getContent(),
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages()
        );
    }

    public Transaction create(Transaction transaction, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));
        transaction.setUser(user);
        log.info("Creating transaction for user: {}", userId);
        return transactionRepository.save(transaction);
    }

    public Transaction getById(String id, String userId) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found"));
        if (!transaction.getUser().getId().equals(userId)) {
            throw new InvalidCredentialsException("Unauthorized");
        }
        log.info("Fetching transaction with id: {} for user: {}", id, userId);
        return transaction;
    }

    public Transaction update(String id, Transaction updatedTransaction, String userId) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found"));
        if (!transaction.getUser().getId().equals(userId)) {
            throw new InvalidCredentialsException("Unauthorized");
        }
        log.info("Updating transaction with id: {} for user: {}", id, userId);
        transaction.setAmount(updatedTransaction.getAmount());
        transaction.setDate(updatedTransaction.getDate());
        transaction.setDescription(updatedTransaction.getDescription());
        transaction.setCategory(updatedTransaction.getCategory());
        transaction.setType(updatedTransaction.getType());
        transaction.setTitle(updatedTransaction.getTitle());
        return transactionRepository.save(transaction);
    }

    public void delete(String id, String userId) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found"));
        if (!transaction.getUser().getId().equals(userId)) {
            throw new InvalidCredentialsException("Unauthorized");
        }
        log.info("Deleting transaction with id: {} for user: {}", id, userId);
        transactionRepository.delete(transaction);
    }
}