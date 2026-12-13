package com.bankcore.controller;

import com.bankcore.dto.response.AccountResponse;
import com.bankcore.dto.response.AdminOverviewResponse;
import com.bankcore.dto.response.CustomerProfileResponse;
import com.bankcore.dto.response.PagedResponse;
import com.bankcore.dto.response.TransactionResponse;
import com.bankcore.entity.AccountStatus;
import com.bankcore.entity.TransactionType;
import com.bankcore.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewResponse> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/customers")
    public ResponseEntity<PagedResponse<CustomerProfileResponse>> searchCustomers(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.searchCustomers(query, page, size));
    }

    @GetMapping("/accounts")
    public ResponseEntity<PagedResponse<AccountResponse>> searchAccounts(
            @RequestParam(required = false) AccountStatus status,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.searchAccounts(status, query, page, size));
    }

    @GetMapping("/transactions")
    public ResponseEntity<PagedResponse<TransactionResponse>> searchTransactions(
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.searchTransactions(type, search, page, size));
    }

    @PostMapping("/accounts/{accountNumber}/close")
    public ResponseEntity<AccountResponse> closeAccount(@PathVariable String accountNumber) {
        return ResponseEntity.ok(adminService.closeAccountByAdmin(accountNumber));
    }
}
