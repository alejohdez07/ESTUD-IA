package com.byr.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PedidoResponse {
    private Long id;
    private String referencia;
    private String clienteEmail;
    private String clienteNombre;
    private BigDecimal total;
    private String estado;
    private String metodoPago;
    private Boolean pagoConfirmado;
    private String wompiLinkId;
    private LocalDateTime creadoEn;
    private LocalDateTime fechaConfirmacion;
    private List<PedidoItemResponse> items;
}
