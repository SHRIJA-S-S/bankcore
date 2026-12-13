package com.bankcore.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Authenticated principal used by BankCore.
 *
 * Why a custom principal instead of Spring's built-in UserDetails?
 * The JWT authentication filter needs the user's current token version to
 * decide whether a token has been revoked. Keeping it on the principal means
 * every authenticated request is checked against the database-backed value.
 */
public final class BankCoreUserPrincipal implements UserDetails {

    private final Long userId;
    private final String email;
    private final String passwordHash;
    private final boolean enabled;
    private final long tokenVersion;
    private final List<GrantedAuthority> authorities;

    public BankCoreUserPrincipal(Long userId,
                                 String email,
                                 String passwordHash,
                                 boolean enabled,
                                 long tokenVersion,
                                 Collection<? extends GrantedAuthority> authorities) {
        this.userId = userId;
        this.email = email;
        this.passwordHash = passwordHash;
        this.enabled = enabled;
        this.tokenVersion = tokenVersion;
        this.authorities = List.copyOf(authorities);
    }

    public Long getUserId() {
        return userId;
    }

    public long getTokenVersion() {
        return tokenVersion;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
