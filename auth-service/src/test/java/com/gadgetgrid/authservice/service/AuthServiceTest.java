package com.gadgetgrid.authservice.service;

import com.gadgetgrid.authservice.config.RabbitMQConfig;
import com.gadgetgrid.authservice.dto.AuthResponse;
import com.gadgetgrid.authservice.dto.LoginRequest;
import com.gadgetgrid.authservice.dto.RegisterRequest;
import com.gadgetgrid.authservice.entity.User;
import com.gadgetgrid.authservice.entity.Role;
import com.gadgetgrid.authservice.exception.InvalidCredentialsException;
import com.gadgetgrid.authservice.exception.UserAlreadyExistsException;
import com.gadgetgrid.authservice.repository.UserRepository;
import com.gadgetgrid.authservice.security.JwtProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private RabbitTemplate rabbitTemplate;

    @Mock
    private JwtProvider jwtProvider;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerSavesUserAndPublishesRegistrationEvent() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("gadget-user");
        request.setEmail("User@Example.com");
        request.setPassword("strong-password");
        when(passwordEncoder.encode(request.getPassword())).thenReturn("hashed-password");
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(UUID.randomUUID());
            return user;
        });

        authService.register(request);

        org.mockito.ArgumentCaptor<User> userCaptor = org.mockito.ArgumentCaptor.forClass(User.class);
        verify(userRepository).saveAndFlush(userCaptor.capture());
        assertEquals(Role.USER, userCaptor.getValue().getRole());
        verify(rabbitTemplate).convertAndSend(
                eq(RabbitMQConfig.USER_REGISTERED_QUEUE),
                any(UserRegisteredEvent.class)
        );
    }

    @Test
    void registerFailsWhenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("gadget-user");
        request.setEmail("user@example.com");
        request.setPassword("strong-password");
        when(userRepository.existsByEmail("user@example.com")).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> authService.register(request));

        verify(userRepository, never()).saveAndFlush(any(User.class));
        verify(rabbitTemplate, never()).convertAndSend(any(String.class), any(Object.class));
    }

    @Test
    void registerTranslatesConcurrentDuplicateEmailFailure() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("gadget-user");
        request.setEmail("user@example.com");
        request.setPassword("strong-password");
        when(passwordEncoder.encode(request.getPassword())).thenReturn("hashed-password");
        when(userRepository.saveAndFlush(any(User.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate email"));

        assertThrows(UserAlreadyExistsException.class, () -> authService.register(request));

        verify(rabbitTemplate, never()).convertAndSend(any(String.class), any(Object.class));
    }

    @Test
    void loginReturnsJwtForValidCredentials() {
        LoginRequest request = new LoginRequest();
        request.setEmail("User@Example.com");
        request.setPassword("correct-password");
        User user = new User();
        user.setEmail("user@example.com");
        user.setUsername("gadget-user");
        user.setPassword("hashed-password");
        user.setRole(Role.USER);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(request.getPassword(), user.getPassword())).thenReturn(true);
        when(jwtProvider.generateToken(user.getEmail(), user.getRole())).thenReturn("signed.jwt.token");

        AuthResponse response = authService.login(request);

        assertEquals("signed.jwt.token", response.getJwtToken());
        assertEquals("USER", response.getRole());
        assertEquals("user@example.com", response.getEmail());
        assertEquals("gadget-user", response.getUsername());
    }

    @Test
    void loginFailsForInvalidCredentials() {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("wrong-password");
        User user = new User();
        user.setEmail("user@example.com");
        user.setPassword("hashed-password");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(request.getPassword(), user.getPassword())).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> authService.login(request));
    }
}
