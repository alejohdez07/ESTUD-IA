package com.byr.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String referencia;

    @Column(name = "cliente_email", nullable = false, length = 150)
    private String clienteEmail;

    @Column(name = "cliente_nombre", nullable = false, length = 120)
    private String clienteNombre;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Column(nullable = false, length = 40)
    private String estado;

    @Column(name = "metodo_pago", length = 30)
    private String metodoPago;

    @Column(name = "pago_confirmado")
    private Boolean pagoConfirmado;

    @Column(name = "stock_aplicado")
    private Boolean stockAplicado;

    @Column(name = "wompi_link_id", length = 80)
    private String wompiLinkId;

    @Column(name = "creado_en")
    private LocalDateTime creadoEn;

    @Column(name = "fecha_confirmacion")
    private LocalDateTime fechaConfirmacion;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    private List<PedidoItem> items = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (creadoEn == null) creadoEn = LocalDateTime.now();
        if (pagoConfirmado == null) pagoConfirmado = false;
        if (stockAplicado == null) stockAplicado = false;
        if (estado == null) estado = "Pendiente";
    }
}
