package com.gadgetgrid.apigateway.filter;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtAuthenticationFilterTest {

    private static final String SECRET = Base64.getEncoder().encodeToString(
            "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8)
    );

    private JwtAuthenticationFilter filter;
    private SecretKey key;

    @BeforeEach
    void setUp() {
        filter = new JwtAuthenticationFilter(SECRET);
        key = Keys.hmacShaKeyFor(Base64.getDecoder().decode(SECRET));
    }

    @Test
    void forwardsAuthenticatedIdentityAndRole() throws Exception {
        MockHttpServletRequest request = request("GET", "/api/orders/7");
        request.addHeader("Authorization", "Bearer " + token("USER"));
        request.addHeader("X-User-Id", "spoofed@example.com");
        request.addHeader("X-User-Role", "ADMIN");
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        HttpServletRequest forwarded = (HttpServletRequest) chain.getRequest();
        assertEquals("user@example.com", forwarded.getHeader("X-User-Id"));
        assertEquals("USER", forwarded.getHeader("X-User-Role"));
    }

    @Test
    void deniesUserAccessToAdminOnlyEndpoints() throws Exception {
        MockHttpServletRequest request = request("GET", "/api/orders/admin/all");
        request.addHeader("Authorization", "Bearer " + token("USER"));
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(403, response.getStatus());
        assertTrue(response.getContentAsString().contains("Access denied: ADMIN role required"));
        assertNull(chain.getRequest());
    }

    @Test
    void allowsAdminAccessToAdminOnlyEndpoints() throws Exception {
        MockHttpServletRequest request = request("PATCH", "/api/orders/7/status");
        request.addHeader("Authorization", "Bearer " + token("ADMIN"));
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertEquals("ADMIN", ((HttpServletRequest) chain.getRequest()).getHeader("X-User-Role"));
    }

    @Test
    void defaultsMissingRoleClaimToUser() throws Exception {
        MockHttpServletRequest request = request("GET", "/api/orders/7");
        request.addHeader("Authorization", "Bearer " + tokenWithoutRole());
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertEquals("USER", ((HttpServletRequest) chain.getRequest()).getHeader("X-User-Role"));
    }

    private MockHttpServletRequest request(String method, String path) {
        return new MockHttpServletRequest(method, path);
    }

    private String token(String role) {
        return Jwts.builder()
                .subject("user@example.com")
                .claim("role", role)
                .signWith(key)
                .compact();
    }

    private String tokenWithoutRole() {
        return Jwts.builder()
                .subject("user@example.com")
                .signWith(key)
                .compact();
    }
}
