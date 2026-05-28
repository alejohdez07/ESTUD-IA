package com.byr.service;

import com.byr.dto.CategoriaRequest;
import com.byr.dto.CategoriaResponse;
import com.byr.entity.Categoria;
import com.byr.repository.CategoriaRepository;
import com.byr.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAll().stream()
                .map(CategoriaMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return CategoriaMapper.toResponse(findById(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest request) {
        String codigo = request.getCodigo().trim();
        if (categoriaRepository.existsByCodigo(codigo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoría con ese código");
        }

        Categoria categoria = Categoria.builder()
                .codigo(codigo)
                .nombre(request.getNombre().trim())
                .descripcion(trimOrNull(request.getDescripcion()))
                .build();

        return CategoriaMapper.toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest request) {
        Categoria categoria = findById(id);
        String codigo = request.getCodigo().trim();

        if (categoriaRepository.existsByCodigoAndIdNot(codigo, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoría con ese código");
        }

        categoria.setCodigo(codigo);
        categoria.setNombre(request.getNombre().trim());
        categoria.setDescripcion(trimOrNull(request.getDescripcion()));

        return CategoriaMapper.toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria categoria = findById(id);
        long productos = productoRepository.countByCategoriaId(categoria.getId());
        if (productos > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No se puede eliminar la categoría porque tiene productos asociados");
        }
        categoriaRepository.delete(categoria);
    }

    Categoria findById(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));
    }

    private static String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
