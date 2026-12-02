package com.gadgetgrid.authservice.dto;

import lombok.Data;

@Data
public class AuthResponse {

    private final String jwtToken;
    private final String role;
    private final String email;
    private final String username;
}
