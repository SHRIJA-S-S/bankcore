package com.bankcore.dto.response;

import java.util.List;

public record UserSummaryResponse(
        String email,
        List<String> roles,
        String fullName,
        String customerCode
) {
}
