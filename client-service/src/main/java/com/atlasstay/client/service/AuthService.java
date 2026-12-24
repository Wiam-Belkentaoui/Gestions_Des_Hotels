package com.atlasstay.client.service;

import com.atlasstay.client.dto.*;
import com.atlasstay.client.entity.Role;
import com.atlasstay.client.entity.User;
import com.atlasstay.client.repository.UserRepository;
import com.atlasstay.client.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    public RegisterResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
        }
        Role role = (req.role() == Role.HOTELIER) ? Role.HOTELIER : Role.CLIENT;
        String code = generateOtp();

        User user = new User(
                normalizedEmail,
                passwordEncoder.encode(req.password()),
                req.firstName().trim(),
                req.lastName().trim(),
                req.phone(),
                req.city(),
                role
        );
        user.setEmailVerified(false);
        user.setVerificationCode(code);
        user.setVerificationCodeExpiresAt(LocalDateTime.now().plusMinutes(15));

        User saved = userRepository.save(user);
        emailService.sendVerificationEmail(saved.getEmail(), saved.getFirstName(), code);

        String msg = emailService.isMailEnabled()
                ? "Un code de confirmation à 6 chiffres a été envoyé à votre adresse email."
                : "Compte créé. SMTP non configuré : utilisez le code affiché ci-dessous (mode dev) pour confirmer votre email.";
        return new RegisterResponse(msg, saved.getEmail(), false, emailService.isMailEnabled() ? null : code);
    }

    public AuthResponse verifyEmail(VerifyEmailRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compte introuvable."));

        if (user.isEmailVerified()) {
            return new AuthResponse(jwtService.generateToken(user), UserDto.from(user));
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(req.code().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code de confirmation invalide.");
        }

        if (user.getVerificationCodeExpiresAt() == null || user.getVerificationCodeExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expiré. Veuillez demander un nouveau code.");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationCodeExpiresAt(null);
        User saved = userRepository.save(user);

        return new AuthResponse(jwtService.generateToken(saved), UserDto.from(saved));
    }

    public RegisterResponse resendVerification(EmailRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compte introuvable."));

        if (user.isEmailVerified()) {
            return new RegisterResponse("Votre email est déjà confirmé.", user.getEmail(), true, null);
        }

        String code = generateOtp();
        user.setVerificationCode(code);
        user.setVerificationCodeExpiresAt(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);

        emailService.sendVerificationEmail(user.getEmail(), user.getFirstName(), code);

        String msg = emailService.isMailEnabled()
                ? "Un nouveau code de confirmation a été envoyé par email."
                : "Nouveau code généré (mode dev : SMTP non configuré).";
        return new RegisterResponse(msg, user.getEmail(), false, emailService.isMailEnabled() ? null : code);
    }

    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));
        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect.");
        }
        if (!user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "EMAIL_NOT_VERIFIED: Veuillez confirmer votre adresse email avec le code reçu.");
        }
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserDto.from(user));
    }

    public RegisterResponse forgotPassword(EmailRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucun compte associé à cet email."));

        String code = generateOtp();
        user.setResetPasswordCode(code);
        user.setResetPasswordExpiresAt(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);

        emailService.sendPasswordResetEmail(user.getEmail(), user.getFirstName(), code);

        String msg = emailService.isMailEnabled()
                ? "Un code de réinitialisation a été envoyé à votre adresse email."
                : "Code de réinitialisation généré (mode dev : SMTP non configuré).";
        return new RegisterResponse(msg, user.getEmail(), user.isEmailVerified(), emailService.isMailEnabled() ? null : code);
    }

    public void resetPassword(ResetPasswordRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compte introuvable."));

        if (user.getResetPasswordCode() == null || !user.getResetPasswordCode().equals(req.code().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code de réinitialisation invalide.");
        }
        if (user.getResetPasswordExpiresAt() == null || user.getResetPasswordExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expiré. Veuillez refaire une demande.");
        }

        user.setPassword(passwordEncoder.encode(req.newPassword()));
        user.setResetPasswordCode(null);
        user.setResetPasswordExpiresAt(null);
        user.setEmailVerified(true);
        userRepository.save(user);
    }

    private String generateOtp() {
        int value = 100000 + RANDOM.nextInt(900000);
        return String.valueOf(value);
    }
}
