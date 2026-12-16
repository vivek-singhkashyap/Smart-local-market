package com.vivek.smartLocalVersion2.dto;

import com.vivek.smartLocalVersion2.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AuthDTOs {
    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank String mobileNumber,
            @NotBlank String password,
            @NotBlank String fullName,
            @NotNull Role role
    ) {}

    public record LoginRequest(
            @NotBlank String email,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String token,
            Long userId,
            String email,
            String fullName,
            String role,
            Long shopId
    ) {}
}