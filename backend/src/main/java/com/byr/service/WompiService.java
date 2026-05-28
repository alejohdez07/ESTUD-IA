package com.byr.service;

import com.byr.dto.WompiLinkRequest;
import com.byr.dto.WompiLinkResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;

@Service
public class WompiService {

    private static final Logger log = LoggerFactory.getLogger(WompiService.class);

    @Value("${wompi.private-key}")
    private String privateKey;

    @Value("${wompi.api-url}")
    private String apiUrl;

    @Value("${wompi.checkout-base-url}")
    private String checkoutBaseUrl;

    @Value("${wompi.integrity-secret}")
    private String integritySecret;

    @Value("${wompi.events-secret}")
    private String eventsSecret;

    private final RestClient restClient;

    public WompiService() {
        this.restClient = RestClient.create();
    }

    public WompiLinkResponse createPaymentLink(WompiLinkRequest request) {
        Map<String, Object> body = buildRequestBody(request);

        log.info("Creando link de pago Wompi para SKU: {}", request.getSku());

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.post()
                    .uri(apiUrl + "/payment_links")
                    .header("Authorization", "Bearer " + privateKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (response == null || !response.containsKey("data")) {
                log.error("Wompi respuesta sin campo 'data': {}", response);
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Respuesta inválida de Wompi");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            String linkId = (String) data.get("id");

            if (linkId == null || linkId.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Wompi no retornó un ID de link válido");
            }

            return new WompiLinkResponse(linkId, checkoutBaseUrl + "/" + linkId);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (RestClientResponseException e) {
            String wompiBody = e.getResponseBodyAsString();
            log.error("Wompi HTTP {}: {}", e.getStatusCode(), wompiBody);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Wompi rechazó la solicitud (" + e.getStatusCode() + "): " + wompiBody);
        } catch (RestClientException e) {
            log.error("Error de red al llamar Wompi: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "No se pudo conectar con Wompi: " + e.getMessage());
        } catch (Exception e) {
            log.error("Error inesperado Wompi: {}", e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Error inesperado al crear link de pago: " + e.getMessage());
        }
    }

    /**
     * Busca transacciones Wompi por referencia (el orderId enviado como SKU).
     * Útil para pedidos antiguos donde no se guardó el linkId.
     * Retorna APPROVED si existe alguna transacción aprobada, el estado de la más
     * reciente si no, o PENDING si no hay ninguna.
     *
     * @param referencia orderId del pedido (ej. "ord_1779925707689_3934")
     * @return estado de la transacción
     */
    public String getTransactionStatusByReference(String referencia) {
        if (referencia == null || !referencia.matches("[a-zA-Z0-9\\-_]{1,64}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Referencia inválida");
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.get()
                    .uri(apiUrl + "/transactions?reference=" + referencia)
                    .header("Authorization", "Bearer " + privateKey)
                    .retrieve()
                    .body(Map.class);

            if (response == null || !response.containsKey("data")) {
                return "PENDING";
            }

            @SuppressWarnings("unchecked")
            java.util.List<Map<String, Object>> data =
                    (java.util.List<Map<String, Object>>) response.get("data");

            if (data == null || data.isEmpty()) {
                return "PENDING";
            }

            for (Map<String, Object> tx : data) {
                if ("APPROVED".equals(tx.get("status"))) return "APPROVED";
            }
            // Retornar el estado de la transacción más reciente (primera en la lista)
            return String.valueOf(data.get(0).getOrDefault("status", "PENDING"));

        } catch (ResponseStatusException e) {
            throw e;
        } catch (RestClientResponseException e) {
            log.error("Wompi buscar por referencia HTTP {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Error al consultar transacciones en Wompi (" + e.getStatusCode() + ")");
        } catch (RestClientException e) {
            log.error("Error de red al buscar por referencia Wompi: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "No se pudo conectar con Wompi: " + e.getMessage());
        }
    }

    private Map<String, Object> buildRequestBody(WompiLinkRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("name", request.getName());
        body.put("description", request.getDescription() != null ? request.getDescription() : "");
        body.put("single_use", true);
        body.put("collect_shipping", false);
        body.put("currency", "COP");

        if (request.getAmountInCents() != null) {
            body.put("amount_in_cents", request.getAmountInCents());
        }
        if (request.getSku() != null && !request.getSku().isBlank()) {
            body.put("sku", request.getSku());
        }
        if (request.getRedirectUrl() != null && !request.getRedirectUrl().isBlank()) {
            body.put("redirect_url", request.getRedirectUrl());
        }
        return body;
    }

    /**
     * Consulta el estado actual de una transacción en Wompi.
     * Retorna el campo "status" (PENDING, APPROVED, DECLINED, VOIDED, ERROR).
     *
     * @param transaccionId ID de la transacción Wompi (alfanumérico)
     * @return estado de la transacción
     */
    public String getTransactionStatus(String transaccionId) {
        // Validar formato para prevenir path traversal (solo alfanumérico y guiones)
        if (transaccionId == null || !transaccionId.matches("[a-zA-Z0-9\\-_]{1,64}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID de transacción inválido");
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.get()
                    .uri(apiUrl + "/transactions/" + transaccionId)
                    .header("Authorization", "Bearer " + privateKey)
                    .retrieve()
                    .body(Map.class);

            if (response == null || !response.containsKey("data")) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Respuesta inválida de Wompi");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            String status = (String) data.get("status");
            if (status == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Wompi no retornó estado de transacción");
            }
            return status;

        } catch (ResponseStatusException e) {
            throw e;
        } catch (RestClientResponseException e) {
            log.error("Wompi verificar transaccion HTTP {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Error al verificar transacción en Wompi (" + e.getStatusCode() + ")");
        } catch (RestClientException e) {
            log.error("Error de red al verificar transaccion Wompi: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "No se pudo conectar con Wompi: " + e.getMessage());
        }
    }

    /**
     * Consulta el estado de un link de pago Wompi y retorna el estado de la transacción asociada.
     * Wompi marca el link como INACTIVE cuando el pago se completó (single_use=true).
     * Retorna el estado de la transacción: APPROVED, DECLINED, VOIDED, ERROR o PENDING.
     *
     * @param linkId ID del link de pago Wompi
     * @return estado de la transacción (o PENDING si aún no se ha pagado)
     */
    public String getPaymentLinkTransactionStatus(String linkId) {
        if (linkId == null || !linkId.matches("[a-zA-Z0-9\\-_]{1,64}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID de link inválido");
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.get()
                    .uri(apiUrl + "/payment_links/" + linkId)
                    .header("Authorization", "Bearer " + privateKey)
                    .retrieve()
                    .body(Map.class);

            if (response == null || !response.containsKey("data")) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Respuesta inválida de Wompi");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.get("data");

            @SuppressWarnings("unchecked")
            java.util.List<Map<String, Object>> transactions =
                    (java.util.List<Map<String, Object>>) data.get("transactions");

            if (transactions == null || transactions.isEmpty()) {
                return "PENDING";
            }

            // Buscar la primera transacción aprobada; si no, retornar la última conocida
            for (Map<String, Object> tx : transactions) {
                String txStatus = (String) tx.get("status");
                if ("APPROVED".equals(txStatus)) return "APPROVED";
            }
            // Si hay transacciones pero ninguna aprobada, retornar el estado de la última
            return String.valueOf(transactions.get(0).getOrDefault("status", "PENDING"));

        } catch (ResponseStatusException e) {
            throw e;
        } catch (RestClientResponseException e) {
            log.error("Wompi verificar link HTTP {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Error al verificar link en Wompi (" + e.getStatusCode() + ")");
        } catch (RestClientException e) {
            log.error("Error de red al verificar link Wompi: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "No se pudo conectar con Wompi: " + e.getMessage());
        }
    }

    /**
     * Genera la firma de integridad SHA-256 requerida por Wompi para
     * validar que una transacción no fue manipulada.
     * Formato: SHA256( referencia + monto_en_centavos + moneda + integritySecret )
     *
     * @param referencia      Identificador único de la transacción
     * @param amountInCents   Monto en centavos
     * @param currency        Moneda (ej. "COP")
     * @return hash SHA-256 en hexadecimal
     */
    public String generarFirmaIntegridad(String referencia, long amountInCents, String currency) {
        String cadena = referencia + amountInCents + currency + integritySecret;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(cadena.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Error al generar firma de integridad");
        }
    }

    /**
     * Procesa el cuerpo de un evento Wompi (webhook).
     * Valida el checksum SHA-256 y retorna los datos de la transacción si el evento
     * corresponde a una transacción con estado final.
     *
     * @param body mapa con el JSON completo enviado por Wompi
     * @return mapa con { "reference", "status", "transactionId" } o null si el evento no aplica
     * @throws ResponseStatusException 401 si el checksum no coincide
     */
    @SuppressWarnings("unchecked")
    public Map<String, String> procesarWebhook(Map<String, Object> body) {
        // --- 1. Validar checksum -----------------------------------------
        Map<String, Object> signatureBlock = (Map<String, Object>) body.get("signature");
        if (signatureBlock == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Falta bloque signature");
        }

        java.util.List<String> properties = (java.util.List<String>) signatureBlock.get("properties");
        String receivedChecksum = (String) signatureBlock.get("checksum");
        Object timestampObj = body.get("timestamp");

        if (properties == null || receivedChecksum == null || timestampObj == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Firma incompleta");
        }

        // Navegar el objeto data para obtener el valor de cada propiedad
        Map<String, Object> data = (Map<String, Object>) body.get("data");
        StringBuilder concatenado = new StringBuilder();
        for (String prop : properties) {
            // Las propiedades usan notación "transaction.id" → data.transaction.id
            String[] parts = prop.split("\\.", 2);
            Object current = data;
            for (String part : parts) {
                if (current instanceof Map) {
                    current = ((Map<String, Object>) current).get(part);
                } else {
                    current = null;
                    break;
                }
            }
            concatenado.append(current != null ? current.toString() : "");
        }
        concatenado.append(timestampObj);
        concatenado.append(eventsSecret);

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(concatenado.toString().getBytes(StandardCharsets.UTF_8));
            String calculado = HexFormat.of().formatHex(hash);

            if (!calculado.equalsIgnoreCase(receivedChecksum)) {
                log.warn("Wompi webhook: checksum inválido. Recibido={} Calculado={}", receivedChecksum, calculado);
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Checksum de evento inválido");
            }
        } catch (NoSuchAlgorithmException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error SHA-256");
        }

        // --- 2. Extraer datos de la transacción --------------------------
        String event = (String) body.get("event");
        if (!"transaction.updated".equals(event)) {
            log.info("Wompi webhook: evento '{}' ignorado", event);
            return null; // evento que no manejamos, responder 200 de todas formas
        }

        Map<String, Object> transaction = (Map<String, Object>) data.get("transaction");
        if (transaction == null) return null;

        String status = (String) transaction.get("status");
        String reference = (String) transaction.get("reference");
        String transactionId = (String) transaction.get("id");

        log.info("Wompi webhook: transaccion={} reference={} status={}", transactionId, reference, status);

        return Map.of(
                "transactionId", transactionId != null ? transactionId : "",
                "reference", reference != null ? reference : "",
                "status", status != null ? status : "UNKNOWN"
        );
    }
}
