package com.byr.service;

import com.byr.dto.ProductoResponse;
import com.byr.entity.Producto;

public final class ProductoMapper {

    private ProductoMapper() {
    }

    public static ProductoResponse toResponse(Producto producto) {
        return ProductoResponse.builder()
                .id(producto.getId())
                .codigo(producto.getCodigo())
                .nombre(producto.getNombre())
                .categoriaId(producto.getCategoria().getId())
                .categoriaCodigo(producto.getCategoria().getCodigo())
                .categoriaNombre(producto.getCategoria().getNombre())
                .precio(producto.getPrecio())
                .stock(producto.getStock())
                .stockMinimo(producto.getStockMinimo())
                .descripcion(producto.getDescripcion())
                .imagen(producto.getImagen())
                .activo(producto.getActivo())
                .creadoEn(producto.getCreadoEn())
                .build();
    }
}
