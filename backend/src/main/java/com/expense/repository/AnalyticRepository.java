package com.expense.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.expense.model.Transaction;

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
        String type,
        LocalDate start,
        LocalDate end
    );
}
