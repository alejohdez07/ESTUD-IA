package com.byr.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PedidoRequest {

    @NotBlank
    private String referencia;

    @NotBlank
    private String clienteEmail;

    @NotBlank
    private String clienteNombre;

    @NotNull
    private BigDecimal total;

    private String metodoPago;

    private List<PedidoItemRequest> items;
}
