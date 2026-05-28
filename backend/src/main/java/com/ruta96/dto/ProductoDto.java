package com.ruta96.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductoDto {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 150)
    private String nombre;

    private String descripcion;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private BigDecimal precio;

    private String material;

    /** Valores válidos: clothing, shoes, accessory, service */
    private String tipo;

    private String imagen;

    @Min(value = 0, message = "El stock no puede ser negativo")
    private Integer stock;

    private List<OpcionDto> opciones;

    @Data
    public static class OpcionDto {
        /** "talla" o "color" */
        @NotBlank
        private String tipoOpcion;

        @NotBlank
        private String valor;
    }
}
