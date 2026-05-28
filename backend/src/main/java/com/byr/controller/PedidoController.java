package com.byr.controller;

import com.byr.dto.PedidoRequest;
import com.byr.dto.PedidoResponse;
import com.byr.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crear(@Valid @RequestBody PedidoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidoService.crearPedido(request));
    }

    @GetMapping
    public ResponseEntity<List<PedidoResponse>> listar(
            @RequestParam(required = false) String email,
            @RequestParam(defaultValue = "false") boolean admin) {
        return ResponseEntity.ok(pedidoService.listar(email, admin));
    }

    @PatchMapping("/{referencia}/estado")
    public ResponseEntity<PedidoResponse> actualizarEstado(
            @PathVariable String referencia,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(pedidoService.actualizarEstado(referencia, body.get("estado")));
    }

    @PatchMapping("/{referencia}/pago")
    public ResponseEntity<PedidoResponse> confirmarPago(
            @PathVariable String referencia,
            @RequestBody Map<String, Boolean> body) {
        boolean aprobado = Boolean.TRUE.equals(body.get("aprobado"));
        return ResponseEntity.ok(pedidoService.confirmarPago(referencia, aprobado));
    }

    @PatchMapping("/{referencia}/wompi-link")
    public ResponseEntity<PedidoResponse> actualizarWompiLink(
            @PathVariable String referencia,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(pedidoService.actualizarWompiLinkId(referencia, body.get("wompiLinkId")));
    }
}
