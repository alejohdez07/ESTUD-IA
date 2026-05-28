package com.ruta96.repository;

import com.ruta96.entity.Factura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FacturaRepository extends JpaRepository<Factura, Integer> {
    List<Factura> findByUsuarioIdOrderByFechaPedidoDesc(Integer usuarioId);
}
