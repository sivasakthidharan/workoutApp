package com.workout.workout.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.workout.workout.model.AppUser;
import com.workout.workout.repository.AppUserRepository;

import com.workout.workout.repository.AppUserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createDemoUser(
            AppUserRepository repository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (repository.findByUserId("demo").isEmpty()) {

                AppUser user = new AppUser(
                    "demo",
                    passwordEncoder.encode("123456")
                );

                repository.save(user);

                System.out.println("Demo user created!");
            }
        };
    }
}
