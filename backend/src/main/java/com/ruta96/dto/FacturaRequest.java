package com.ruta96.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class FacturaRequest {

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal subtotal;

    private BigDecimal descuentoProducto = BigDecimal.ZERO;
    private BigDecimal descuentoCarrito = BigDecimal.ZERO;
    private BigDecimal envio = BigDecimal.ZERO;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal total;

    private String metodoPago;

    /* Datos de envío */
    private String nombreDestinatario;
    private String telefonoEnvio;
    private String direccionEnvio;
    private String ciudadEnvio;
    private String notas;

    @NotEmpty(message = "El pedido debe tener al menos un item")
    private List<ItemDto> items;

    @Data
    public static class ItemDto {
        private Integer productoId;

        @NotBlank
        private String nombreProducto;

        @NotNull
        @Min(1)
        private Integer cantidad;

        @NotNull
        @DecimalMin("0.01")
        private BigDecimal precioUnitario;

        private String talla;
        private String color;
        private String material;

        private BigDecimal descuento = BigDecimal.ZERO;
    }
}
