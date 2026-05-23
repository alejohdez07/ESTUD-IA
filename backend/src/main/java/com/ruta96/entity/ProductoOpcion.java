package com.ruta96.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "producto_opciones")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoOpcion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Producto producto;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_opcion", columnDefinition = "ENUM('talla','color') NOT NULL")
    private TipoOpcion tipoOpcion;

    @Column(nullable = false, length = 50)
    private String valor;

    public enum TipoOpcion { talla, color }
}
