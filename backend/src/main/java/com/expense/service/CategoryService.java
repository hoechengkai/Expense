package com.expense.service;

import com.expense.exception.CategoryNotFoundException;
import com.expense.exception.InvalidCredentialsException;
import com.expense.exception.UserNotFoundException;
import com.expense.model.Category;
import com.expense.model.User;
import com.expense.repository.CategoryRepository;
import com.expense.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public List<Category> getAll(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        log.info("Fetching categories for user: {}", user.getId());
        return categoryRepository.findByUser(user);
    }

    public Category create(Category category, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        category.setUser(user);
        log.info("Creating category for user: {}", user.getId());
        return categoryRepository.save(category);
    }

    public void delete(String id, String userId) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException("Category not found"));

        if (!category.getUser().getId().equals(userId)) {
            throw new InvalidCredentialsException("Unauthorized");
        }
        log.info("Deleting category with id: {} for user: {}", id, userId);
        categoryRepository.delete(category);
    }
}