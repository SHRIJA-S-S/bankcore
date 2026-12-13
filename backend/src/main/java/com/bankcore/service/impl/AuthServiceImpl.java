package com.bankcore.service.impl;

import com.bankcore.dto.request.ChangePasswordRequest;
import com.bankcore.dto.request.LoginRequest;
import com.bankcore.dto.request.RegisterRequest;
import com.bankcore.dto.response.AuthResponse;
import com.bankcore.dto.response.UserSummaryResponse;
import com.bankcore.entity.Customer;
import com.bankcore.entity.Role;
import com.bankcore.entity.RoleName;
import com.bankcore.entity.User;
import com.bankcore.exception.DuplicateResourceException;
import com.bankcore.exception.InvalidCredentialsException;
import com.bankcore.exception.InvalidTransactionException;
import com.bankcore.exception.ResourceNotFoundException;
import com.bankcore.repository.CustomerRepository;
import com.bankcore.repository.RoleRepository;
import com.bankcore.repository.UserRepository;
import com.bankcore.security.CustomUserDetailsService;
import com.bankcore.security.JwtService;
import com.bankcore.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    public AuthServiceImpl(UserRepository userRepository,
                           RoleRepository roleRepository,
                           CustomerRepository customerRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           CustomUserDetailsService userDetailsService,
                           JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }
        if (customerRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("An account with this phone number already exists");
        }

        Role customerRole = roleRepository.findByName(RoleName.ROLE_CUSTOMER)
                .orElseThrow(() -> new IllegalStateException("ROLE_CUSTOMER is not seeded in database"));

        User user = new User(email, passwordEncoder.encode(request.password()));
        user.addRole(customerRole);
        User savedUser = userRepository.save(user);

        String customerCode = "CUST-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        Customer customer = new Customer(savedUser, customerCode, request.fullName(), phone, request.address());
        customerRepository.save(customer);

        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String token = jwtService.generateToken(userDetails);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), buildSummary(savedUser, customer));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.password()));
        } catch (BadCredentialsException ex) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), buildSummary(user, customer));
    }

    @Override
    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
        return buildSummary(user, customer);
    }

    @Override
    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new InvalidTransactionException("New password must differ from current password");
        }

        user.changePasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private UserSummaryResponse buildSummary(User user, Customer customer) {
        List<String> roles = user.getRoles().stream()
                .map(r -> r.getName().name())
                .sorted()
                .toList();
        return new UserSummaryResponse(
                user.getEmail(),
                roles,
                customer != null ? customer.getFullName() : "BankCore Administrator",
                customer != null ? customer.getCustomerCode() : null
        );
    }
}
