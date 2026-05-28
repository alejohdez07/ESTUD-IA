package com.byr.service;

import com.byr.dto.CategoriaResponse;
import com.byr.entity.Categoria;

public final class CategoriaMapper {

    private CategoriaMapper() {
    }

    public static CategoriaResponse toResponse(Categoria categoria) {
        return CategoriaResponse.builder()
                .id(categoria.getId())
                .codigo(categoria.getCodigo())
                .nombre(categoria.getNombre())
                .descripcion(categoria.getDescripcion())
                .creadoEn(categoria.getCreadoEn())
                .build();
    }
}
