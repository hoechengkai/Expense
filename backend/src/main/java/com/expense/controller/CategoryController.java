package com.expense.controller;

import com.expense.model.Category;
import com.expense.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public List<Category> getAll(@RequestHeader("X-User-Id") String userId) {
        return categoryService.getAll(userId);
    }

    @PostMapping
    public Category create(@RequestBody Category category, @RequestHeader("X-User-Id") String userId) {
        return categoryService.create(category, userId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id, @RequestHeader("X-User-Id") String userId) {
        categoryService.delete(id, userId);
    }
}