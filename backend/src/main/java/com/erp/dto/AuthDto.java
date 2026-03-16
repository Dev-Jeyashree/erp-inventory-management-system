package com.erp.dto;

import com.erp.model.User;
import jakarta.validation.constraints.*;
import lombok.*;

public class AuthDto {

    @Data
    public static class LoginRequest {
        @NotBlank
        private String username;
        @NotBlank
        private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank
        private String username;
        @NotBlank
        @Size(min = 6)
        private String password;
        @NotBlank
        private String fullName;
        @Email
        private String email;
        @NotNull
        private User.Role role;
    }

    @Data
    @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private String username;
        private String fullName;
        private String role;
    }
}
