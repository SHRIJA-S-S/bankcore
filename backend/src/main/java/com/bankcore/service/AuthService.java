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
    void changePassword(String email, ChangePasswordRequest request);
}
