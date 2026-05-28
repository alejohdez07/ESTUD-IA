package com.byr.controller;

import com.byr.dto.WompiLinkRequest;
import com.byr.dto.WompiLinkResponse;
import com.byr.service.PedidoService;
import com.byr.service.WompiService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/pagos")
public class WompiController {

    // Emitters SSE indexados por referencia del pedido: cada cliente escucha solo su pedido
    private static final Map<String, SseEmitter> sseEmitters = new ConcurrentHashMap<>();

    private final WompiService wompiService;
    private final PedidoService pedidoService;

    public WompiController(WompiService wompiService, PedidoService pedidoService) {
        this.wompiService = wompiService;
        this.pedidoService = pedidoService;
    }

    /**
     * Endpoint SSE al que el frontend se suscribe para escuchar actualizaciones
     * de UN pedido específico. Cada cliente solo recibe eventos de su propia referencia.
     * GET /api/pagos/wompi/eventos/{referencia}
     */
    @GetMapping(value = "/wompi/eventos/{referencia}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter suscribirEventos(@PathVariable String referencia) {
        SseEmitter emitter = new SseEmitter(5 * 60 * 1000L); // 5 minutos máximo
        sseEmitters.put(referencia, emitter);
        emitter.onCompletion(() -> sseEmitters.remove(referencia, emitter));
        emitter.onTimeout(() -> sseEmitters.remove(referencia, emitter));
        emitter.onError(e -> sseEmitters.remove(referencia, emitter));
        return emitter;
    }

    /** Envía el evento solo al cliente que está escuchando esa referencia y cierra el stream. */
    private void broadcastPagoActualizado(String referencia, String estado) {
        SseEmitter emitter = sseEmitters.remove(referencia);
        if (emitter == null) return; // nadie escuchando esta referencia
        try {
            emitter.send(SseEmitter.event()
                    .name("pago-actualizado")
                    .data(Map.of("referencia", referencia, "estado", estado),
                            MediaType.APPLICATION_JSON));
            emitter.complete();
        } catch (IOException e) {
            // Cliente se desconectó antes de recibir el evento
        }
    }

    /**
     * Crea un link de pago en Wompi y retorna la URL del checkout.
     * POST /api/pagos/wompi/link
     *
     * La llave privada de Wompi se mantiene en el backend (application.properties),
     * nunca se expone al cliente.
     */
    @PostMapping("/wompi/link")
    public ResponseEntity<WompiLinkResponse> crearLinkDePago(
            @Valid @RequestBody WompiLinkRequest request) {
        return ResponseEntity.ok(wompiService.createPaymentLink(request));
    }

    /**
     * Genera la firma de integridad SHA-256 para una transacción.
     * Requerida por Wompi para validar que los datos no fueron manipulados.
     * POST /api/pagos/wompi/firma
     *
     * Body: { "referencia": "ord_abc", "monto": 5000000, "moneda": "COP" }
     */
    @PostMapping("/wompi/firma")
    public ResponseEntity<Map<String, String>> generarFirma(
            @RequestBody FirmaRequest body) {
        String firma = wompiService.generarFirmaIntegridad(
                body.referencia(), body.monto(), body.moneda());
        return ResponseEntity.ok(Map.of("firma", firma));
    }

    /**
     * Verifica el estado del pago buscando transacciones Wompi por referencia (orderId).
     * Funciona para cualquier pedido, incluso sin linkId guardado.
     * GET /api/pagos/wompi/verificar/{referencia}
     *
     * Retorna: { "status": "APPROVED" | "DECLINED" | "PENDING" | "VOIDED" | "ERROR" }
     */
    @GetMapping("/wompi/verificar/{referencia}")
    public ResponseEntity<Map<String, String>> verificarPorReferencia(
            @PathVariable String referencia) {
        String status = wompiService.getTransactionStatusByReference(referencia);
        return ResponseEntity.ok(Map.of("status", status));
    }

    /**
     * Verifica el estado de la transacción asociada a un link de pago Wompi.
     * GET /api/pagos/wompi/link/{linkId}/estado
     *
     * Retorna: { "status": "APPROVED" | "DECLINED" | "PENDING" | "VOIDED" | "ERROR" }
     */
    @GetMapping("/wompi/link/{linkId}/estado")
    public ResponseEntity<Map<String, String>> verificarEstadoLink(
            @PathVariable String linkId) {
        String status = wompiService.getPaymentLinkTransactionStatus(linkId);
        return ResponseEntity.ok(Map.of("status", status));
    }

    /**
     * Verifica el estado de una transacción Wompi.
     * GET /api/pagos/wompi/transaccion/{id}
     *
     * Retorna: { "status": "APPROVED" | "DECLINED" | "PENDING" | "VOIDED" | "ERROR" }
     */
    @GetMapping("/wompi/transaccion/{id}")
    public ResponseEntity<Map<String, String>> verificarTransaccion(
            @PathVariable String id) {
        String status = wompiService.getTransactionStatus(id);
        return ResponseEntity.ok(Map.of("status", status));
    }

    /**
     * Recibe notificaciones (eventos/webhooks) enviadas por Wompi cuando cambia
     * el estado de una transacción.  Wompi hace POST a esta URL con un JSON que
     * incluye firma SHA-256 para verificar autenticidad.
     *
     * POST /api/pagos/wompi/webhook
     *
     * Flujo:
     *  1. WompiService valida el checksum usando el Secreto de Eventos.
     *  2. Si el evento es transaction.updated con status APPROVED o un estado
     *     final (DECLINED, VOIDED, ERROR), se actualiza el pedido en MySQL.
     *  3. Siempre responde HTTP 200 (Wompi reintenta si no recibe 200).
     */
    @PostMapping("/wompi/webhook")
    public ResponseEntity<Void> webhook(@RequestBody Map<String, Object> body) {
        try {
            Map<String, String> tx = wompiService.procesarWebhook(body);
            if (tx != null && !tx.get("reference").isBlank()) {
                String status = tx.get("status");
                boolean aprobado = "APPROVED".equals(status);
                boolean estadoFinal = aprobado || "DECLINED".equals(status)
                        || "VOIDED".equals(status) || "ERROR".equals(status);

                if (estadoFinal) {
                    // Actualizar el pedido en MySQL usando la referencia (orderId)
                    try {
                        pedidoService.confirmarPago(tx.get("reference"), aprobado);
                    } catch (Exception e) {
                        // El pedido puede no estar en MySQL aún (orden localStorage sin sync)
                        // No fallar: siempre responder 200 a Wompi
                    }
                    // Notificar al frontend en tiempo real via SSE
                    String estadoNuevo = aprobado ? "En preparación" : "Cancelado";
                    broadcastPagoActualizado(tx.get("reference"), estadoNuevo);
                }
            }
        } catch (org.springframework.web.server.ResponseStatusException e) {
            if (e.getStatusCode().value() == 401) {
                // Checksum inválido: ignorar silenciosamente y responder 200
                // para que Wompi no reintente con datos potencialmente falsificados
            }
        } catch (Exception ignored) {}

        return ResponseEntity.ok().build();
    }

    record FirmaRequest(
            @NotBlank String referencia,
            @Min(100) long monto,
            @NotBlank @Size(max = 3) String moneda) {}
}
