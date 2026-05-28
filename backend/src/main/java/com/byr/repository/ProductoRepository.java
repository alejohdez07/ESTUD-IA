package com.byr.repository;

import com.byr.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    Optional<Producto> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    @Query("SELECT p FROM Producto p JOIN FETCH p.categoria ORDER BY p.nombre ASC")
    List<Producto> findAllWithCategoria();

    @Query("SELECT p FROM Producto p JOIN FETCH p.categoria WHERE p.activo = true ORDER BY p.nombre ASC")
    List<Producto> findActivosWithCategoria();

    long countByCategoriaId(Long categoriaId);
}
