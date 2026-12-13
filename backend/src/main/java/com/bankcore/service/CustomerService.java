package com.bankcore.service;

import com.bankcore.dto.request.UpdateProfileRequest;
import com.bankcore.dto.response.CustomerProfileResponse;

public interface CustomerService {
    CustomerProfileResponse getMyProfile(String userEmail);
    CustomerProfileResponse updateMyProfile(String userEmail, UpdateProfileRequest request);
}
