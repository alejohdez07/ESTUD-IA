package com.byr.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class PedidoItemRequest {
    private Long productoId;
    private String nombre;
    private BigDecimal precio;
    private Integer cantidad;
    private BigDecimal subtotal;
}
