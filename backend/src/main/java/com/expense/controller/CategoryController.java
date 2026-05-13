package com.expense.controller;

import com.expense.model.Category;
import com.expense.service.CategoryService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public List<Category> getAll(HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return categoryService.getAll(userId);
    }

    @PostMapping
    public Category create(@RequestBody Category category, HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        return categoryService.create(category, userId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id, HttpSession session) {
        String userId = (String) session.getAttribute("userId");
        categoryService.delete(id, userId);
    }
}