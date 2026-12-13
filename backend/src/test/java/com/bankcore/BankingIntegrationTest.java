package com.bankcore;

import com.bankcore.entity.Customer;
import com.bankcore.entity.Role;
import com.bankcore.entity.RoleName;
import com.bankcore.entity.User;
import com.bankcore.repository.AccountRepository;
import com.bankcore.repository.CustomerRepository;
import com.bankcore.repository.RoleRepository;
import com.bankcore.repository.TransactionRepository;
import com.bankcore.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BankingIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @BeforeEach
    void setUpCleanData() {
        transactionRepository.deleteAll();
        accountRepository.deleteAll();
        customerRepository.deleteAll();
        userRepository.deleteAll();

        Role customerRole = roleRepository.findByName(RoleName.ROLE_CUSTOMER).orElseThrow();
        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN).orElseThrow();

        User aliceUser = new User("alice@bankcore.local", "hashed-pw-1");
        aliceUser.addRole(customerRole);
        userRepository.save(aliceUser);
        customerRepository.save(new Customer(aliceUser, "CUST-A1", "Alice Menon", "+91-9811111111", "Mumbai"));

        User bobUser = new User("bob@bankcore.local", "hashed-pw-2");
        bobUser.addRole(customerRole);
        userRepository.save(bobUser);
        customerRepository.save(new Customer(bobUser, "CUST-B1", "Bob Verma", "+91-9822222222", "Delhi"));

        User adminUser = new User("admin@bankcore.local", "hashed-pw-admin");
        adminUser.addRole(adminRole);
        userRepository.save(adminUser);
    }

    private String extractJsonField(String json, String fieldName) {
        String key = "\"" + fieldName + "\":\"";
        int start = json.indexOf(key) + key.length();
        int end = json.indexOf("\"", start);
        return json.substring(start, end);
    }

    @Test
    void fullBankingLifecycleAndIdempotentTransferWorkEndToEnd() throws Exception {
        // 1. Alice creates a SAVINGS account with 5000.00
        MvcResult aliceCreate = mockMvc.perform(post("/api/accounts")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountType": "SAVINGS", "initialDeposit": 5000.00}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accountType").value("SAVINGS"))
                .andExpect(jsonPath("$.balance").value(5000.00))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andReturn();

        String aliceAcct = extractJsonField(aliceCreate.getResponse().getContentAsString(), "accountNumber");

        // 2. Duplicate SAVINGS account for Alice is rejected
        mockMvc.perform(post("/api/accounts")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountType": "SAVINGS", "initialDeposit": 1000.00}
                                """))
                .andExpect(status().isConflict());

        // 3. Bob creates a CURRENT account with 1000.00
        MvcResult bobCreate = mockMvc.perform(post("/api/accounts")
                        .with(user("bob@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountType": "CURRENT", "initialDeposit": 1000.00}
                                """))
                .andExpect(status().isCreated())
                .andReturn();

        String bobAcct = extractJsonField(bobCreate.getResponse().getContentAsString(), "accountNumber");

        // 4. Alice deposits 1500.00 -> balance 6500.00
        mockMvc.perform(post("/api/transactions/deposit")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountNumber": "%s", "amount": 1500.00, "description": "Salary"}
                                """.formatted(aliceAcct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balanceAfter").value(6500.00));

        // 5. Alice withdraws 500.00 -> balance 6000.00
        mockMvc.perform(post("/api/transactions/withdraw")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountNumber": "%s", "amount": 500.00, "description": "ATM"}
                                """.formatted(aliceAcct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balanceAfter").value(6000.00));

        // 6. Alice transfers 2000.00 to Bob with Idempotency-Key
        String idempotencyKey = UUID.randomUUID().toString();
        String transferBody = """
                {
                  "fromAccountNumber": "%s",
                  "toAccountNumber": "%s",
                  "amount": 2000.00,
                  "description": "Rent payment"
                }
                """.formatted(aliceAcct, bobAcct);

        mockMvc.perform(post("/api/transactions/transfer")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(transferBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.senderBalanceAfter").value(4000.00));

        // 7. Re-submitting exact same transfer with same Idempotency-Key does NOT double-debit Alice!
        mockMvc.perform(post("/api/transactions/transfer")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(transferBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.senderBalanceAfter").value(4000.00));

        // Verify Bob's balance is 3000.00 (1000 + 2000 once)
        mockMvc.perform(get("/api/accounts/" + bobAcct)
                        .with(user("bob@bankcore.local").roles("CUSTOMER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(3000.00));

        // 8. Bob cannot access Alice's account or transaction history
        mockMvc.perform(get("/api/accounts/" + aliceAcct)
                        .with(user("bob@bankcore.local").roles("CUSTOMER")))
                .andExpect(status().isForbidden());

        // 9. Alice's filtered transaction history works
        mockMvc.perform(get("/api/transactions/account/" + aliceAcct)
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .param("type", "TRANSFER_OUT")
                        .param("search", "Rent"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].debit").value(2000.00));

        // 10. Customer cannot access Admin overview; Admin can
        mockMvc.perform(get("/api/admin/overview")
                        .with(user("alice@bankcore.local").roles("CUSTOMER")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/overview")
                        .with(user("admin@bankcore.local").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCustomers").value(2))
                .andExpect(jsonPath("$.activeAccounts").value(2));

        // 11. Closing account requires 0.00 balance
        mockMvc.perform(post("/api/accounts/" + aliceAcct + "/close")
                        .with(user("alice@bankcore.local").roles("CUSTOMER")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/transactions/withdraw")
                        .with(user("alice@bankcore.local").roles("CUSTOMER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountNumber": "%s", "amount": 4000.00, "description": "Final withdrawal"}
                                """.formatted(aliceAcct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balanceAfter").value(0.00));

        mockMvc.perform(post("/api/accounts/" + aliceAcct + "/close")
                        .with(user("alice@bankcore.local").roles("CUSTOMER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"));

        assertThat(accountRepository.findByAccountNumber(aliceAcct).orElseThrow().getBalance())
                .isEqualByComparingTo("0.00");
    }

    @Test
    @WithMockUser(username = "alice@bankcore.local", roles = "CUSTOMER")
    void invalidTransactionsReturnProperErrors() throws Exception {
        // Create account for Alice
        MvcResult createRes = mockMvc.perform(post("/api/accounts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountType": "SAVINGS", "initialDeposit": 500.00}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String acct = extractJsonField(createRes.getResponse().getContentAsString(), "accountNumber");

        // Negative deposit blocked by Bean Validation
        mockMvc.perform(post("/api/transactions/deposit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountNumber": "%s", "amount": -50.00}
                                """.formatted(acct)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.amount").exists());

        // Self-transfer rejected
        mockMvc.perform(post("/api/transactions/transfer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromAccountNumber": "%s", "toAccountNumber": "%s", "amount": 100.00}
                                """.formatted(acct, acct)))
                .andExpect(status().isBadRequest());

        // Insufficient funds on SavingsAccount rejected
        mockMvc.perform(post("/api/transactions/withdraw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountNumber": "%s", "amount": 1000.00}
                                """.formatted(acct)))
                .andExpect(status().isBadRequest());
    }
}
