package com.expense.service;

import com.expense.model.User;
import com.expense.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    public User login(String name, String password) {

        User user = userRepository.findByName(name)
                .orElseThrow(() -> new RuntimeException("User not found"));
        // password is in plaintext now, change later
        if (!user.getPassword().equals(password)) {
            throw new RuntimeException("Invalid credentials");
        }
        if (!user.isApproved()) {
            throw new RuntimeException("Account is pending approval");
        }
        return user;
    }

    public User register(String name, String email, String password) {
        if (userRepository.findByName(name).isPresent()) {
            throw new RuntimeException("Name already in use");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already in use");
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(password); // store in plaintext for now, change later
        return userRepository.save(user);
    }
}