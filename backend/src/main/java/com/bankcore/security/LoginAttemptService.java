package com.bankcore.security;

import com.bankcore.exception.TooManyRequestsException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Small in-memory brute-force guard for the login endpoint.
 *
 * Design notes:
 * - Keyed by normalized email so one account cannot be password-guessed.
 * - After N failures, authentication is rejected until the sliding window ends.
 * - A successful login clears the counter.
 * - This is intentionally local to one backend instance. A multi-instance
 *   deployment would replace the map with Redis or another shared store.
 */
@Service
public class LoginAttemptService {

    private static final int MAX_TRACKED_KEYS = 10_000;

    private final int maxAttempts;
    private final Duration lockDuration;
    private final Map<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    public LoginAttemptService(
            @Value("${app.security.login-max-attempts:5}") int maxAttempts,
            @Value("${app.security.login-lock-duration-ms:900000}") long lockDurationMs) {
        this.maxAttempts = Math.max(1, maxAttempts);
        this.lockDuration = Duration.ofMillis(Math.max(1_000, lockDurationMs));
    }

    public void assertLoginAllowed(String email) {
        String key = normalize(email);
        AttemptWindow window = attempts.get(key);
        if (window == null) {
            return;
        }
        if (window.isExpired()) {
            attempts.remove(key, window);
            return;
        }
        if (window.failures() >= maxAttempts) {
            long secondsLeft = Math.max(1, Duration.between(Instant.now(), window.expiresAt()).toSeconds());
            throw new TooManyRequestsException(
                    "Too many failed login attempts. Try again in " + secondsLeft + " seconds.");
        }
    }

    public void recordFailure(String email) {
        String key = normalize(email);
        Instant expiresAt = Instant.now().plus(lockDuration);
        attempts.compute(key, (ignored, existing) -> {
            if (existing == null || existing.isExpired()) {
                return new AttemptWindow(1, expiresAt);
            }
            return new AttemptWindow(existing.failures() + 1, expiresAt);
        });
        pruneIfNecessary();
    }

    public void reset(String email) {
        attempts.remove(normalize(email));
    }

    private void pruneIfNecessary() {
        if (attempts.size() <= MAX_TRACKED_KEYS) {
            return;
        }
        attempts.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }

    private String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private record AttemptWindow(int failures, Instant expiresAt) {
        boolean isExpired() {
            return !expiresAt.isAfter(Instant.now());
        }
    }
}
