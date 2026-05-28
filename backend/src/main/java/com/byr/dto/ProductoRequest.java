package com.byr.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductoRequest {

    @Size(max = 50)
    private String codigo;

    @NotBlank
    @Size(min = 3, max = 200)
    private String nombre;

    @NotNull
    private Long categoriaId;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal precio;

    @NotNull
    @Min(0)
    private Integer stock;

    @NotNull
    @Min(0)
    private Integer stockMinimo;

    @NotBlank
    @Size(min = 8)
    private String descripcion;

    private String imagen;

    private Boolean activo;
}
