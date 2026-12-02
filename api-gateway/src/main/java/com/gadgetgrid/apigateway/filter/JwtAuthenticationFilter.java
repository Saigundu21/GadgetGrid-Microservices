package com.gadgetgrid.apigateway.filter;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequestWrapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.util.List;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.Locale;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final SecretKey key;

    public JwtAuthenticationFilter(@Value("${security.jwt.secret}") String secret) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())
                || path.startsWith("/v3/api-docs")
                || path.equals("/auth/v3/api-docs")
                || path.equals("/products/v3/api-docs")
                || path.equals("/orders/v3/api-docs")
                || path.equals("/payments/v3/api-docs")
                || path.startsWith("/swagger-ui")
                || path.equals("/swagger-ui.html")
                || path.equals("/api/auth")
                || path.startsWith("/api/auth/")
                || ("GET".equalsIgnoreCase(request.getMethod())
                && (path.equals("/api/products") || path.startsWith("/api/products/")))) {
            filterChain.doFilter(request, response);
            return;
        }

        String authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            unauthorized(response);
            return;
        }

        String token = authorizationHeader.substring(BEARER_PREFIX.length());
        String userId;
        String userRole;
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            userId = claims.getSubject();
            userRole = claims.get("role", String.class);
            if (userId == null || userId.isBlank()) {
                unauthorized(response);
                return;
            }
            if (userRole == null || userRole.isBlank()) {
                userRole = "USER";
            }
        } catch (JwtException | IllegalArgumentException exception) {
            unauthorized(response);
            return;
        }

        if (requiresAdmin(request.getMethod(), path) && !"ADMIN".equalsIgnoreCase(userRole)) {
            forbidden(response);
            return;
        }

        String finalUserRole = userRole.toUpperCase(Locale.ROOT);
        filterChain.doFilter(new HttpServletRequestWrapper(request) {
            @Override
            public String getHeader(String name) {
                if ("X-User-Id".equalsIgnoreCase(name)) {
                    return userId;
                }
                if ("X-User-Role".equalsIgnoreCase(name)) {
                    return finalUserRole;
                }
                return super.getHeader(name);
            }

            @Override
            public Enumeration<String> getHeaders(String name) {
                if ("X-User-Id".equalsIgnoreCase(name)) {
                    return Collections.enumeration(Collections.singletonList(userId));
                }
                if ("X-User-Role".equalsIgnoreCase(name)) {
                    return Collections.enumeration(Collections.singletonList(finalUserRole));
                }
                return super.getHeaders(name);
            }
            @Override
            public Enumeration<String> getHeaderNames() {
                List<String> names = Collections.list(super.getHeaderNames());
                if (names.stream().noneMatch("X-User-Id"::equalsIgnoreCase)) {
                    names.add("X-User-Id");
                }
                if (names.stream().noneMatch("X-User-Role"::equalsIgnoreCase)) {
                    names.add("X-User-Role");
                }
                return Collections.enumeration(names);
            }
        }, response);
    }

    private boolean requiresAdmin(String method, String path) {
        if (("POST".equalsIgnoreCase(method)
                || "PUT".equalsIgnoreCase(method)
                || "DELETE".equalsIgnoreCase(method))
                && (path.equals("/api/products") || path.startsWith("/api/products/"))) {
            return true;
        }
        if ("PATCH".equalsIgnoreCase(method) && path.matches("/api/orders/[^/]+/status")) {
            return true;
        }
        return "GET".equalsIgnoreCase(method) && path.startsWith("/api/orders/admin/");
    }

    private void unauthorized(HttpServletResponse response) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"Unauthorized\"}");
    }

    private void forbidden(HttpServletResponse response) throws IOException {
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"Access denied: ADMIN role required\"}");
    }
}
