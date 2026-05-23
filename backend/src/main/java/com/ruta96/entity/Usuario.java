package com.ruta96.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 50)
    private String usuario;

    @Column(nullable = false, length = 255)
    private String contrasena;

    @Column(length = 100)
    private String correo;

    @Column(name = "nombre_completo", length = 100)
    private String nombreCompleto;

    @Column(length = 20)
    private String telefono;

    @Column(length = 100)
    private String empresa;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('admin','usuario') DEFAULT 'usuario'")
    @Builder.Default
    private Rol rol = Rol.usuario;

    @Column(name = "fecha_registro")
    private LocalDateTime fechaRegistro;

    @Column
    @Builder.Default
    private Boolean activo = true;

    @PrePersist
    public void prePersist() {
        if (fechaRegistro == null) fechaRegistro = LocalDateTime.now();
        if (activo == null) activo = true;
        if (rol == null) rol = Rol.usuario;
    }

    public enum Rol { admin, usuario }
}
