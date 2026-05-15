package com.expense.service;

import com.expense.exception.InvalidCredentialsException;
import com.expense.exception.UserAlreadyExistsException;
import com.expense.exception.UserNotFoundException;
import com.expense.model.User;
import com.expense.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    public User login(String name, String password) {

        User user = userRepository.findByName(name)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        // password is in plaintext now, change later
        if (!user.getPassword().equals(password)) {
            throw new InvalidCredentialsException("Invalid credentials");
        }
        if (!user.isApproved()) {
            log.warn("Attempted login for unapproved user: {}", user.getName());
            throw new InvalidCredentialsException("Account is pending approval");
        }
        log.info("User logged in: {}", user.getName());
        return user;
    }

    public User register(String name, String email, String password) {
        if (userRepository.findByName(name).isPresent()) {
            throw new UserAlreadyExistsException("Name already in use");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new UserAlreadyExistsException("Email already in use");
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(password); // store in plaintext for now, change later
        log.info("User registered: {}", user.getName());
        return userRepository.save(user);
    }
}