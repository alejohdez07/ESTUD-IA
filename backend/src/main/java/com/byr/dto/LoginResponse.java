package com.byr.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class LoginResponse {

    private String token;
    private Long userId;
    private String nombre;
    private String email;
    private String rol;
    private List<String> permisos;
}
