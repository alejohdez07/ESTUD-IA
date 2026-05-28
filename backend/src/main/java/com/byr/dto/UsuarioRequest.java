package com.byr.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UsuarioRequest {

    @NotBlank
    @Size(min = 3, max = 120)
    private String nombre;

    @NotBlank
    @Email
    private String email;

    @Size(min = 8, max = 100)
    private String password;

    private String telefono;
    private String direccion;

    @NotBlank
    @Pattern(regexp = "^(?i)(administrator|administrador|employee|empleado|client|usuario|USUARIO|EMPLEADO|ADMINISTRADOR)$")
    private String rol;
}
