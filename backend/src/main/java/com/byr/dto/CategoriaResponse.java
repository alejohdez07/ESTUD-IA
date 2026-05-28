package com.byr.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CategoriaResponse {

    private Long id;
    private String codigo;
    private String nombre;
    private String descripcion;
    private LocalDateTime creadoEn;
}
