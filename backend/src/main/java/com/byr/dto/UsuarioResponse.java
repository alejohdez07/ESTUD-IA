package com.byr.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class UsuarioResponse {

    private Long id;
    private String nombre;
    private String email;
    private String rol;
    private String telefono;
    private String direccion;
    private Boolean activo;
    private LocalDateTime creadoEn;
    private List<String> permisos;
}
