package com.byr.controller;

import com.byr.dto.OtorgarPermisosRequest;
import com.byr.dto.PermisoResponse;
import com.byr.dto.UsuarioResponse;
import com.byr.service.PermisoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/permisos")
public class PermisoController {

    private final PermisoService permisoService;

    public PermisoController(PermisoService permisoService) {
        this.permisoService = permisoService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('PERMISOS_VER')")
    public ResponseEntity<List<PermisoResponse>> listar() {
        return ResponseEntity.ok(permisoService.listarTodos());
    }

    @GetMapping("/usuario/{usuarioId}")
    @PreAuthorize("hasAuthority('PERMISOS_VER')")
    public ResponseEntity<Map<String, Object>> permisosDeUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(Map.of(
                "usuarioId", usuarioId,
                "permisos", permisoService.permisosDeUsuario(usuarioId)
        ));
    }

    @PostMapping("/usuario/{usuarioId}")
    @PreAuthorize("hasAuthority('PERMISOS_OTORGAR')")
    public ResponseEntity<UsuarioResponse> otorgar(
            @PathVariable Long usuarioId,
            @Valid @RequestBody OtorgarPermisosRequest request) {
        return ResponseEntity.ok(permisoService.otorgarPermisos(usuarioId, request));
    }

    @PutMapping("/usuario/{usuarioId}")
    @PreAuthorize("hasAuthority('PERMISOS_OTORGAR')")
    public ResponseEntity<UsuarioResponse> reemplazar(
            @PathVariable Long usuarioId,
            @Valid @RequestBody OtorgarPermisosRequest request) {
        return ResponseEntity.ok(permisoService.reemplazarPermisosExtra(usuarioId, request));
    }

    @DeleteMapping("/usuario/{usuarioId}/{permisoCodigo}")
    @PreAuthorize("hasAuthority('PERMISOS_REVOCAR')")
    public ResponseEntity<UsuarioResponse> revocar(
            @PathVariable Long usuarioId,
            @PathVariable String permisoCodigo) {
        return ResponseEntity.ok(permisoService.revocarPermiso(usuarioId, permisoCodigo));
    }
}
