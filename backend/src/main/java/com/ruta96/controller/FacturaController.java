package com.ruta96.controller;

import com.ruta96.dto.FacturaRequest;
import com.ruta96.entity.Factura;
import com.ruta96.security.JwtUtil;
import com.ruta96.service.FacturaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/facturas")
public class FacturaController {

    private final FacturaService facturaService;
    private final JwtUtil jwtUtil;

    public FacturaController(FacturaService facturaService, JwtUtil jwtUtil) {
        this.facturaService = facturaService;
        this.jwtUtil = jwtUtil;
    }

    /** POST /api/facturas — crea un pedido (autenticado o guest) */
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @Valid @RequestBody FacturaRequest dto,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Integer userId = extractUserId(authHeader);
        Factura factura = facturaService.create(dto, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Pedido creado correctamente",
                "id", factura.getId(),
                "numero_factura", factura.getNumeroFactura()
        ));
    }

    /** GET /api/facturas — lista facturas del usuario autenticado */
    @GetMapping
    public ResponseEntity<List<Factura>> getMine(
            @RequestHeader("Authorization") String authHeader) {
        Integer userId = extractUserId(authHeader);
        return ResponseEntity.ok(facturaService.getByUsuario(userId));
    }

    /** GET /api/facturas/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Factura> getById(
            @PathVariable Integer id,
            @RequestHeader("Authorization") String authHeader) {
        Integer userId = extractUserId(authHeader);
        return ResponseEntity.ok(facturaService.getById(id, userId));
    }

    private Integer extractUserId(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtUtil.isTokenValid(token)) {
                return jwtUtil.extractUserId(token);
            }
        }
        return null;
    }
}
