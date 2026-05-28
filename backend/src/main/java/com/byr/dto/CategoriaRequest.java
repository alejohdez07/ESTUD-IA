package com.byr.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoriaRequest {

    @NotBlank
    @Size(min = 2, max = 50)
    private String codigo;

    @NotBlank
    @Size(min = 2, max = 120)
    private String nombre;

    private String descripcion;
}
