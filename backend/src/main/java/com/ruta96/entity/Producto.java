package com.ruta96.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column(length = 100)
    private String material;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('clothing','shoes','accessory','service') DEFAULT 'clothing'")
    @Builder.Default
    private Tipo tipo = Tipo.clothing;

    @Column(length = 255)
    private String imagen;

    @Column
    @Builder.Default
    private Integer stock = 0;

    @Column
    @Builder.Default
    private Boolean activo = true;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;

    @OneToMany(mappedBy = "producto", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<ProductoOpcion> opciones = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (fechaCreacion == null) fechaCreacion = LocalDateTime.now();
        if (activo == null) activo = true;
        if (tipo == null) tipo = Tipo.clothing;
    }

    public enum Tipo { clothing, shoes, accessory, service }
}
