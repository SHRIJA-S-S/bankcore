package com.bankcore.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.List;

/**
 * Generates and validates HMAC-SHA256 JSON Web Tokens (JWT).
 */
@Service
public class JwtService {

    private static final String TOKEN_VERSION_CLAIM = "tv";

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String rawSecret,
            @Value("${app.jwt.expiration-ms:86400000}") long expirationMs) {
        if (rawSecret == null || rawSecret.trim().length() < 32) {
            throw new IllegalStateException("JWT_SECRET must be configured and at least 32 characters long");
        }
        this.signingKey = deriveKey(rawSecret.trim());
        this.expirationMs = expirationMs;
    }

    public String generateToken(UserDetails userDetails) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();
        long tokenVersion = userDetails instanceof BankCoreUserPrincipal principal
                ? principal.getTokenVersion()
                : 0L;

        return Jwts.builder()
                .subject(userDetails.getUsername())
                .claim("roles", roles)
                .claim(TOKEN_VERSION_CLAIM, tokenVersion)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey)
                .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    /**
     * Returns the token-version claim, or null for legacy/malformed tokens.
     */
    public Long extractTokenVersion(String token) {
        return readTokenVersion(parseClaims(token));
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            Claims claims = parseClaims(token);
            String username = claims.getSubject();
            Date expiration = claims.getExpiration();
            if (username == null
                    || !username.equalsIgnoreCase(userDetails.getUsername())
                    || expiration == null
                    || !expiration.after(new Date())) {
                return false;
            }

            // Revocation check: password change or logout increments the user's
            // token version, so every older token stops validating immediately.
            if (userDetails instanceof BankCoreUserPrincipal principal) {
                Long tokenVersion = readTokenVersion(claims);
                return tokenVersion != null && tokenVersion == principal.getTokenVersion();
            }
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private Long readTokenVersion(Claims claims) {
        Object raw = claims.get(TOKEN_VERSION_CLAIM);
        return raw instanceof Number number ? number.longValue() : null;
    }

    private SecretKey deriveKey(String secret) {
        try {
            byte[] hashed = MessageDigest.getInstance("SHA-256")
                    .digest(secret.getBytes(StandardCharsets.UTF_8));
            return Keys.hmacShaKeyFor(hashed);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
