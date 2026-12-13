package com.bankcore.dto.response;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserSummaryResponse user
) {
}
