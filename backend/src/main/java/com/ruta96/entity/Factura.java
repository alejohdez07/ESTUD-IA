package com.ruta96.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "facturas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Factura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "usuario_id")
    private Integer usuarioId;

    @Column(name = "numero_factura", unique = true, nullable = false, length = 20)
    private String numeroFactura;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('pendiente','confirmada','enviada','entregada','cancelada') DEFAULT 'pendiente'")
    @Builder.Default
    private Estado estado = Estado.pendiente;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "descuento_producto", precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal descuentoProducto = BigDecimal.ZERO;

    @Column(name = "descuento_carrito", precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal descuentoCarrito = BigDecimal.ZERO;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal envio = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Column(name = "metodo_pago", length = 100)
    private String metodoPago;

    @Column(name = "nombre_destinatario", length = 100)
    private String nombreDestinatario;

    @Column(name = "telefono_envio", length = 20)
    private String telefonoEnvio;

    @Column(name = "direccion_envio", columnDefinition = "TEXT")
    private String direccionEnvio;

    @Column(name = "ciudad_envio", length = 100)
    private String ciudadEnvio;

    @Column(columnDefinition = "TEXT")
    private String notas;

    @Column(name = "fecha_pedido")
    private LocalDateTime fechaPedido;

    @Column(name = "fecha_entrega")
    private LocalDateTime fechaEntrega;

    @OneToMany(mappedBy = "factura", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<FacturaItem> items = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (fechaPedido == null) fechaPedido = LocalDateTime.now();
        if (estado == null) estado = Estado.pendiente;
        if (numeroFactura == null) {
            numeroFactura = "R96-" + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        }
    }

    public enum Estado { pendiente, confirmada, enviada, entregada, cancelada }
}
