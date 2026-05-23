package com.ruta96.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CotizacionRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    private String nombre;

    @Size(max = 100)
    private String empresa;

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "Correo inválido")
    private String correo;

    @Size(max = 20)
    private String telefono;

    @NotBlank(message = "El mensaje es obligatorio")
    private String mensaje;
}
