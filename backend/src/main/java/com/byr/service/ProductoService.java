package com.byr.service;

import com.byr.dto.ProductoRequest;
import com.byr.dto.ProductoResponse;
import com.byr.entity.Categoria;
import com.byr.entity.Producto;
import com.byr.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaService categoriaService;

    public ProductoService(ProductoRepository productoRepository, CategoriaService categoriaService) {
        this.productoRepository = productoRepository;
        this.categoriaService = categoriaService;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(boolean soloActivos) {
        List<Producto> productos = soloActivos
                ? productoRepository.findActivosWithCategoria()
                : productoRepository.findAllWithCategoria();
        return productos.stream().map(ProductoMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoMapper.toResponse(findById(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        Categoria categoria = categoriaService.findById(request.getCategoriaId());
        String codigo = resolveCodigo(request.getCodigo());

        if (productoRepository.existsByCodigo(codigo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con ese código");
        }

        Producto producto = Producto.builder()
                .codigo(codigo)
                .nombre(request.getNombre().trim())
                .categoria(categoria)
                .precio(request.getPrecio())
                .stock(request.getStock())
                .stockMinimo(request.getStockMinimo())
                .descripcion(request.getDescripcion().trim())
                .imagen(trimOrNull(request.getImagen()))
                .activo(request.getActivo() != null ? request.getActivo() : true)
                .build();

        return ProductoMapper.toResponse(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = findById(id);
        Categoria categoria = categoriaService.findById(request.getCategoriaId());

        if (request.getCodigo() != null && !request.getCodigo().isBlank()) {
            String codigo = request.getCodigo().trim();
            if (productoRepository.existsByCodigoAndIdNot(codigo, id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con ese código");
            }
            producto.setCodigo(codigo);
        }

        producto.setNombre(request.getNombre().trim());
        producto.setCategoria(categoria);
        producto.setPrecio(request.getPrecio());
        producto.setStock(request.getStock());
        producto.setStockMinimo(request.getStockMinimo());
        producto.setDescripcion(request.getDescripcion().trim());
        producto.setImagen(trimOrNull(request.getImagen()));
        if (request.getActivo() != null) {
            producto.setActivo(request.getActivo());
        }

        return ProductoMapper.toResponse(productoRepository.save(producto));
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = findById(id);
        productoRepository.delete(producto);
    }

    private Producto findById(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    private static String resolveCodigo(String codigo) {
        if (codigo != null && !codigo.isBlank()) {
            return codigo.trim();
        }
        return "prd_" + UUID.randomUUID().toString().substring(0, 8);
    }

    private static String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
