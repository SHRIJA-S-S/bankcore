package com.bankcore.service;

import com.bankcore.dto.request.ChangePasswordRequest;
import com.bankcore.dto.request.LoginRequest;
import com.bankcore.dto.request.RegisterRequest;
import com.bankcore.dto.response.AuthResponse;
import com.bankcore.dto.response.UserSummaryResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserSummaryResponse getCurrentUser(String email);

    /**
     * Changes the password, revokes every previously issued token, and returns
     * a fresh token so the caller's current session stays usable.
     */
    AuthResponse changePassword(String email, ChangePasswordRequest request);

    /**
     * Revokes every token issued for the user. Because BankCore uses stateless
     * JWTs, this is what makes "logout" meaningful on the server.
     */
    void logout(String email);
}
