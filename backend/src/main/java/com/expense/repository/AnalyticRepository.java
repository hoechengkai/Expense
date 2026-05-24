package com.expense.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.expense.dto.CategorySpendDTO;
import com.expense.model.Transaction;
import com.expense.model.TransactionType;

public interface AnalyticRepository extends JpaRepository<Transaction, String> {
    @Query("""
    SELECT 
        t.date,
        t.type,
        SUM(t.amount)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.date BETWEEN :start AND :end
    GROUP BY t.date, t.type
    ORDER BY t.date
    """)
    List<Object[]> findNetGrouped(
        String userId,
        LocalDate start,
        LocalDate end
    );
    
    @Query("""
    SELECT COALESCE(t.category, 'OTHER'), SUM(t.amount)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.type = :type
    AND t.date BETWEEN :start AND :end
    GROUP BY t.category
    ORDER BY SUM(t.amount) DESC
    """)
    List<Object[]> findCategoryBreakdown(
        String userId,
        TransactionType type,
        LocalDate start,
        LocalDate end
    );

    @Query("""
    SELECT t.category, SUM(t.amount)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.date BETWEEN :start AND :end
    GROUP BY t.category
    ORDER BY SUM(t.amount) DESC
    """)
    List<CategorySpendDTO> findTopCategories(
        String userId,
        LocalDate start,
        LocalDate end
    );

    @Query("""
    SELECT AVG(t.amount)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.date BETWEEN :start AND :end
    AND t.type = com.expense.model.TransactionType.EXPENSE
    """)
    BigDecimal findAverageSpend(
        String userId,
        LocalDate start,
        LocalDate end
    );

    @Query("""
    SELECT COUNT(t)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.type = com.expense.model.TransactionType.EXPENSE
    AND t.date BETWEEN :start AND :end
    """)
    Long countTransactions(
        String userId,
        LocalDate start,
        LocalDate end
    );

    Transaction findTopByUserIdAndDateBetweenOrderByAmountDesc(
        String userId,
        LocalDate start,
        LocalDate end
    );
}
