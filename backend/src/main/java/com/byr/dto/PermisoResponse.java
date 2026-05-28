package com.byr.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PermisoResponse {

    private Long id;
    private String codigo;
    private String nombre;
    private String descripcion;
    private String modulo;
}
