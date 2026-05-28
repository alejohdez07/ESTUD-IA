package com.byr.repository;

import com.byr.entity.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findAllByOrderByCreadoEnDesc();
    List<Pedido> findByClienteEmailOrderByCreadoEnDesc(String email);
    Optional<Pedido> findByReferencia(String referencia);
}
