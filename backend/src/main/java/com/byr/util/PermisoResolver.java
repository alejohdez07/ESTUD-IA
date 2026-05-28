package com.byr.util;

import com.byr.entity.Permiso;
import com.byr.entity.Usuario;

import java.util.LinkedHashSet;
import java.util.Set;
import java.util.stream.Collectors;

public final class PermisoResolver {

    private PermisoResolver() {
    }

    public static Set<String> resolveCodigos(Usuario usuario) {
        Set<String> codigos = new LinkedHashSet<>();
        if (usuario.getRol() != null && usuario.getRol().getPermisos() != null) {
            usuario.getRol().getPermisos().stream()
                    .map(Permiso::getCodigo)
                    .forEach(codigos::add);
        }
        if (usuario.getPermisosExtra() != null) {
            usuario.getPermisosExtra().stream()
                    .map(Permiso::getCodigo)
                    .forEach(codigos::add);
        }
        return codigos;
    }

    public static java.util.List<String> resolveSortedList(Usuario usuario) {
        return resolveCodigos(usuario).stream().sorted().collect(Collectors.toList());
    }
}
