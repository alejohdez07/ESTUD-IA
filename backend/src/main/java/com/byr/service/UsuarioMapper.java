package com.byr.service;

import com.byr.dto.UsuarioResponse;
import com.byr.entity.Usuario;
import com.byr.util.PermisoResolver;
import com.byr.util.RolMapper;

public final class UsuarioMapper {

    private UsuarioMapper() {
    }

    public static UsuarioResponse toResponse(Usuario usuario) {
        return UsuarioResponse.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .email(usuario.getEmail())
                .rol(RolMapper.toFrontendCodigo(usuario.getRol().getCodigo()))
                .telefono(usuario.getTelefono())
                .direccion(usuario.getDireccion())
                .activo(usuario.getActivo())
                .creadoEn(usuario.getCreadoEn())
                .permisos(PermisoResolver.resolveSortedList(usuario))
                .build();
    }
}
