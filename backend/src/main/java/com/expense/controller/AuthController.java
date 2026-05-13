package com.expense.controller;

import com.expense.dto.LoginRequest;
import com.expense.model.User;
import com.expense.service.AuthService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public User login(@RequestBody LoginRequest request, HttpSession session) {
        User user = authService.login(request.email(), request.password());
        session.setAttribute("userId", user.getId());
        return user;
    }

    @PostMapping("/logout")
    public void logout(HttpSession session) {
        session.invalidate();
    }
}