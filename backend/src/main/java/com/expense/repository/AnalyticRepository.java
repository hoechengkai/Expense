package com.expense.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.expense.model.Transaction;

public interface AnalyticRepository extends JpaRepository<Transaction, String> {
    @Query("""
    SELECT DATE_TRUNC(:groupBy, t.date),
        SUM(
            CASE
            WHEN :type = 'INCOME' AND t.type = 'INCOME' THEN t.amount
            WHEN :type = 'EXPENSE' AND t.type = 'EXPENSE' THEN t.amount
            WHEN :type = 'NET' AND t.type = 'INCOME' THEN t.amount
            WHEN :type = 'NET' AND t.type = 'EXPENSE' THEN -t.amount
            ELSE 0
            END
        )
    FROM Transaction t
    WHERE t.user.id = :userId
    AND (:start IS NULL OR t.date >= :start)
    AND (:end IS NULL OR t.date <= :end)
    GROUP BY DATE_TRUNC(:groupBy, t.date)
    ORDER BY DATE_TRUNC(:groupBy, t.date)
    """)
    List<Object[]> findNet(
        String userId,
        String type,
        LocalDate start,
        LocalDate end,
        String groupBy
    );
    
    @Query("""
    SELECT COALESCE(t.category, 'OTHER'), SUM(t.amount)
    FROM Transaction t
    WHERE t.user.id = :userId
    AND t.type = :type
    AND (:start IS NULL OR t.date >= :start)
    AND (:end IS NULL OR t.date <= :end)
    GROUP BY t.category
    ORDER BY SUM(t.amount) DESC
    """)
    List<Object[]> findCategoryBreakdown(
        String userId,
        String type,
        LocalDate start,
        LocalDate end
    );
}
