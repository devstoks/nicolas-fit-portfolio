package com.stoks.portfolio_fit.controller;

import com.stoks.portfolio_fit.domain.User;
import com.stoks.portfolio_fit.dto.LoginRequest;
import com.stoks.portfolio_fit.dto.LoginResponse;
import com.stoks.portfolio_fit.security.JwtService;
import com.stoks.portfolio_fit.service.AuthService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        LoginResponse response = new LoginResponse();

        try {
            User user = authService.login(request.getEmail(), request.getPassword());

            String token = jwtService.generateToken(user.getEmail());

            response.setSuccess(true);
            response.setMessage("Login realizado com sucesso.");
            response.setEmail(user.getEmail());
            response.setName(user.getName());
            response.setPictureUrl(user.getPictureUrl());
            response.setToken(token);

        } catch (RuntimeException e) {

            response.setSuccess(false);
            response.setMessage(e.getMessage());
        }

        return response;
    }
}