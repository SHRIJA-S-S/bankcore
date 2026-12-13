package com.bankcore.service.impl;

import com.bankcore.dto.request.UpdateProfileRequest;
import com.bankcore.dto.response.CustomerProfileResponse;
import com.bankcore.entity.Customer;
import com.bankcore.exception.DuplicateResourceException;
import com.bankcore.exception.ResourceNotFoundException;
import com.bankcore.repository.CustomerRepository;
import com.bankcore.service.CustomerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerServiceImpl(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerProfileResponse getMyProfile(String userEmail) {
        Customer customer = customerRepository.findByUserEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
        return CustomerProfileResponse.from(customer);
    }

    @Override
    @Transactional
    public CustomerProfileResponse updateMyProfile(String userEmail, UpdateProfileRequest request) {
        Customer customer = customerRepository.findByUserEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));

        String normalizedPhone = request.phone().trim();
        if (customerRepository.existsByPhoneAndIdNot(normalizedPhone, customer.getId())) {
            throw new DuplicateResourceException("Phone number is already registered with another customer");
        }

        customer.updateProfile(request.fullName(), normalizedPhone, request.address());
        return CustomerProfileResponse.from(customerRepository.save(customer));
    }
}
