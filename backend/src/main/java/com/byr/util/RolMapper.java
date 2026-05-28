package com.byr.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class RolMapper {

    private RolMapper() {
    }

    /** Código persistido en BD (roles.codigo). */
    public static String toDbCodigo(String rolFrontend) {
        if (rolFrontend == null || rolFrontend.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol inválido");
        }
        return switch (rolFrontend.trim().toLowerCase()) {
            case "administrator", "administrador" -> "ADMINISTRADOR";
            case "employee", "empleado" -> "EMPLEADO";
            case "client", "usuario", "user" -> "USUARIO";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol inválido: " + rolFrontend);
        };
    }

    /** Valor compatible con el frontend BYR (auth.js). */
    public static String toFrontendCodigo(String rolDb) {
        if (rolDb == null) {
            return "client";
        }
        return switch (rolDb.toUpperCase()) {
            case "ADMINISTRADOR" -> "administrator";
            case "EMPLEADO" -> "employee";
            case "USUARIO" -> "client";
            default -> "client";
        };
    }
}
