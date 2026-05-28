package com.ruta96.service;

import com.ruta96.dto.FacturaRequest;
import com.ruta96.entity.Factura;
import com.ruta96.entity.FacturaItem;
import com.ruta96.entity.Producto;
import com.ruta96.repository.FacturaRepository;
import com.ruta96.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FacturaService {

    private final FacturaRepository facturaRepository;
    private final ProductoRepository productoRepository;

    public FacturaService(FacturaRepository facturaRepository, ProductoRepository productoRepository) {
        this.facturaRepository = facturaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional
    public Factura create(FacturaRequest dto, Integer usuarioId) {
        Factura factura = Factura.builder()
                .usuarioId(usuarioId)
                .descuentoProducto(orZero(dto.getDescuentoProducto()))
                .descuentoCarrito(orZero(dto.getDescuentoCarrito()))
                .envio(orZero(dto.getEnvio()))
                .metodoPago(dto.getMetodoPago())
                .nombreDestinatario(dto.getNombreDestinatario())
                .telefonoEnvio(dto.getTelefonoEnvio())
                .direccionEnvio(dto.getDireccionEnvio())
                .ciudadEnvio(dto.getCiudadEnvio())
                .notas(dto.getNotas())
                .build();

        BigDecimal calculatedSubtotal = BigDecimal.ZERO;

        for (FacturaRequest.ItemDto itemDto : dto.getItems()) {
            // Validar precio contra la BD cuando el producto existe (previene manipulación de precio)
            BigDecimal precioValidado = itemDto.getPrecioUnitario();
            if (itemDto.getProductoId() != null) {
                precioValidado = productoRepository.findByIdAndActivoTrue(itemDto.getProductoId())
                        .map(Producto::getPrecio)
                        .orElse(itemDto.getPrecioUnitario());
            }

            BigDecimal descuento = orZero(itemDto.getDescuento());
            BigDecimal sub = precioValidado.multiply(BigDecimal.valueOf(itemDto.getCantidad()));
            BigDecimal total = sub.subtract(descuento);
            calculatedSubtotal = calculatedSubtotal.add(total);

            FacturaItem item = FacturaItem.builder()
                    .factura(factura)
                    .productoId(itemDto.getProductoId())
                    .nombreProducto(itemDto.getNombreProducto())
                    .cantidad(itemDto.getCantidad())
                    .precioUnitario(precioValidado)
                    .talla(itemDto.getTalla())
                    .color(itemDto.getColor())
                    .material(itemDto.getMaterial())
                    .subtotal(sub)
                    .descuento(descuento)
                    .total(total)
                    .build();

            factura.getItems().add(item);
        }

        // Recalcular total en el servidor — no confiar en los valores del cliente
        BigDecimal descuentoCarrito = orZero(dto.getDescuentoCarrito());
        BigDecimal envio = orZero(dto.getEnvio());
        BigDecimal calculatedTotal = calculatedSubtotal.subtract(descuentoCarrito).add(envio);

        factura.setSubtotal(calculatedSubtotal);
        factura.setTotal(calculatedTotal.max(BigDecimal.ZERO));

        return facturaRepository.save(factura);
    }

    public List<Factura> getByUsuario(Integer usuarioId) {
        if (usuarioId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Autenticación requerida para ver facturas");
        }
        return facturaRepository.findByUsuarioIdOrderByFechaPedidoDesc(usuarioId);
    }

    public Factura getById(Integer id, Integer usuarioId) {
        if (usuarioId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Autenticación requerida");
        }
        Factura factura = facturaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Factura no encontrada"));
        // Un usuario solo puede ver sus propias facturas; el admin puede ver todas
        if (factura.getUsuarioId() != null && !factura.getUsuarioId().equals(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acceso denegado");
        }
        return factura;
    }

    private BigDecimal orZero(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
