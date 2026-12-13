package com.bankcore.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit tests for JWT issuance, expiry, tamper detection, and token-version
 * revocation. These run without Spring or a database.
 */
class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-key-that-is-at-least-32-characters-long";

    private final JwtService jwtService = new JwtService(SECRET, 60_000);

    @Test
    void generatedTokenCarriesIdentityRoleAndTokenVersion() {
        BankCoreUserPrincipal principal = principal("alice@bankcore.test", 3L);

        String token = jwtService.generateToken(principal);

        assertThat(jwtService.extractUsername(token)).isEqualTo("alice@bankcore.test");
        assertThat(jwtService.extractTokenVersion(token)).isEqualTo(3L);
        assertThat(jwtService.isTokenValid(token, principal)).isTrue();
    }

    @Test
    void tokenBecomesInvalidAfterTokenVersionIsBumped() {
        BankCoreUserPrincipal beforeLogout = principal("alice@bankcore.test", 3L);
        String token = jwtService.generateToken(beforeLogout);

        BankCoreUserPrincipal afterLogout = principal("alice@bankcore.test", 4L);

        assertThat(jwtService.isTokenValid(token, afterLogout)).isFalse();
    }

    @Test
    void tamperedAndExpiredTokensAreRejected() {
        BankCoreUserPrincipal principal = principal("alice@bankcore.test", 0L);
        String token = jwtService.generateToken(principal);

        assertThat(jwtService.isTokenValid(token + "x", principal)).isFalse();

        JwtService alreadyExpired = new JwtService(SECRET, -1_000);
        String expired = alreadyExpired.generateToken(principal);
        assertThat(alreadyExpired.isTokenValid(expired, principal)).isFalse();
    }

    private BankCoreUserPrincipal principal(String email, long tokenVersion) {
        return new BankCoreUserPrincipal(
                1L,
                email,
                "bcrypt-hash-placeholder",
                true,
                tokenVersion,
                List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER"))
        );
    }
}
