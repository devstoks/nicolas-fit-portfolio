package com.stoks.portfolio_fit.configuration;

import com.stoks.portfolio_fit.domain.AuthProvider;
import com.stoks.portfolio_fit.domain.User;
import com.stoks.portfolio_fit.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.seed.email}")
    private String adminEmail;

    @Value("${admin.seed.password}")
    private String adminPassword;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        boolean adminExists = userRepository.findByEmail(adminEmail).isPresent();

        if (!adminExists) {

            User admin = new User(
                    adminEmail,
                    passwordEncoder.encode(adminPassword),
                    AuthProvider.LOCAL
            );

            userRepository.save(admin);

            System.out.println("Usuário administrador criado com sucesso: " + adminEmail);
        }
    }
}