package com.gadgetgrid.authservice.dto;

import lombok.Data;

@Data
public class AuthResponse {

    private final String jwtToken;
}
