package com.byr.repository;

import com.byr.entity.Usuario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @EntityGraph(attributePaths = {"rol", "rol.permisos", "permisosExtra"})
    Optional<Usuario> findByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = {"rol", "rol.permisos", "permisosExtra"})
    @Query("SELECT u FROM Usuario u WHERE u.id = :id")
    Optional<Usuario> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"rol", "rol.permisos", "permisosExtra"})
    @Query("SELECT u FROM Usuario u ORDER BY u.creadoEn DESC")
    List<Usuario> findAllDetailed();

    @Query("SELECT COUNT(u) FROM Usuario u WHERE u.rol.codigo = 'ADMINISTRADOR' AND u.activo = true")
    long countActiveAdministrators();
}
