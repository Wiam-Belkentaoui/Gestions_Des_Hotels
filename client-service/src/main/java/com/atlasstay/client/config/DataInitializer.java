package com.atlasstay.client.config;

import com.atlasstay.client.entity.Role;
import com.atlasstay.client.entity.User;
import com.atlasstay.client.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        userRepository.save(new User(
                "client@atlasstay.ma",
                passwordEncoder.encode("Client123!"),
                "Youssef",
                "Benali",
                "+212 661-234567",
                "Casablanca",
                Role.CLIENT
        ));
        userRepository.save(new User(
                "hotelier@atlasstay.ma",
                passwordEncoder.encode("Hotelier123!"),
                "Karim",
                "El Fassi",
                "+212 661-987654",
                "Marrakech",
                Role.HOTELIER
        ));
        userRepository.save(new User(
                "sara@atlasstay.ma",
                passwordEncoder.encode("Client123!"),
                "Sara",
                "Tazi",
                "+212 662-445566",
                "Rabat",
                Role.CLIENT
        ));
        log.info("Seeded default AtlasStay demo users (client@atlasstay.ma, hotelier@atlasstay.ma, sara@atlasstay.ma)");
    }
}
