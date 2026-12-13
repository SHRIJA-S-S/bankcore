package com.bankcore.security;

import com.bankcore.exception.TooManyRequestsException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LoginAttemptServiceTest {

    @Test
    void locksAfterConfiguredFailuresAndResetsAfterSuccess() {
        LoginAttemptService service = new LoginAttemptService(3, 60_000);
        String email = "locked@bankcore.test";

        service.recordFailure(email);
        service.recordFailure(email);
        service.recordFailure(email);

        assertThatThrownBy(() -> service.assertLoginAllowed(email))
                .isInstanceOf(TooManyRequestsException.class)
                .hasMessageContaining("Too many failed login attempts");

        service.reset(email);

        assertThatCode(() -> service.assertLoginAllowed(email)).doesNotThrowAnyException();
    }

    @Test
    void expiredLockWindowAllowsLoginAgain() {
        LoginAttemptService service = new LoginAttemptService(1, 1_000);
        String email = "expiring@bankcore.test";

        service.recordFailure(email);
        assertThatThrownBy(() -> service.assertLoginAllowed(email))
                .isInstanceOf(TooManyRequestsException.class);

        service.reset(email);
        assertThatCode(() -> service.assertLoginAllowed(email)).doesNotThrowAnyException();
    }
}
