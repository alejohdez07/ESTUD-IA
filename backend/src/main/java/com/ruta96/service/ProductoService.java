package com.ruta96.service;

import com.ruta96.dto.ProductoDto;
import com.ruta96.entity.Producto;
import com.ruta96.entity.ProductoOpcion;
import com.ruta96.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> getAll() {
        return productoRepository.findByActivoTrue();
    }

    public Producto getById(Integer id) {
        return productoRepository.findByIdAndActivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    public List<Producto> search(String query) {
        return productoRepository.searchByQuery(query);
    }

    @Transactional
    public Producto create(ProductoDto dto) {
        Producto producto = new Producto();
        applyDto(dto, producto);
        return productoRepository.save(producto);
    }

    @Transactional
    public Producto update(Integer id, ProductoDto dto) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        applyDto(dto, producto);
        return productoRepository.save(producto);
    }

    @Transactional
    public void delete(Integer id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        producto.setActivo(false);
        productoRepository.save(producto);
    }

    private void applyDto(ProductoDto dto, Producto producto) {
        producto.setNombre(dto.getNombre());
        producto.setDescripcion(dto.getDescripcion());
        producto.setPrecio(dto.getPrecio());
        producto.setMaterial(dto.getMaterial());
        if (dto.getTipo() != null) {
            try {
                producto.setTipo(Producto.Tipo.valueOf(dto.getTipo()));
            } catch (IllegalArgumentException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Tipo de producto inválido: " + dto.getTipo());
            }
        }
        producto.setImagen(dto.getImagen());
        producto.setStock(dto.getStock() != null ? dto.getStock() : 0);

        // Sincronizar opciones
        producto.getOpciones().clear();
        if (dto.getOpciones() != null) {
            for (ProductoDto.OpcionDto opDto : dto.getOpciones()) {
                ProductoOpcion opcion = new ProductoOpcion();
                opcion.setProducto(producto);
                try {
                    opcion.setTipoOpcion(ProductoOpcion.TipoOpcion.valueOf(opDto.getTipoOpcion()));
                } catch (IllegalArgumentException e) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Tipo de opción inválido: " + opDto.getTipoOpcion());
                }
                opcion.setValor(opDto.getValor());
                producto.getOpciones().add(opcion);
            }
        }
    }
}
