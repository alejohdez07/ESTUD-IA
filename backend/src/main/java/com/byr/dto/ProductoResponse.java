package com.byr.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class ProductoResponse {

    private Long id;
    private String codigo;
    private String nombre;
    private Long categoriaId;
    private String categoriaCodigo;
    private String categoriaNombre;
    private BigDecimal precio;
    private Integer stock;
    private Integer stockMinimo;
    private String descripcion;
    private String imagen;
    private Boolean activo;
    private LocalDateTime creadoEn;
}
