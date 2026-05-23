package com.ruta96.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private Integer usuarioId;
    private String usuario;
    private String rol;
}
