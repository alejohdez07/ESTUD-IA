package com.byr.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProfileRequest {

    @NotBlank
    @Size(min = 3, max = 120)
    private String nombre;

    @NotBlank
    @Email
    private String email;

    /** Opcional. Si se envía, debe cumplir política de contraseña fuerte. */
    @Size(min = 8, max = 100)
    private String password;

    private String telefono;
    private String direccion;
}
