package com.byr.service;

import com.byr.dto.PedidoItemResponse;
import com.byr.dto.PedidoRequest;
import com.byr.dto.PedidoResponse;
import com.byr.entity.Pedido;
import com.byr.entity.PedidoItem;
import com.byr.repository.PedidoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;

    public PedidoService(PedidoRepository pedidoRepository) {
        this.pedidoRepository = pedidoRepository;
    }

    @Transactional
    public PedidoResponse crearPedido(PedidoRequest request) {
        if (pedidoRepository.findByReferencia(request.getReferencia()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un pedido con esa referencia");
        }

        Pedido pedido = Pedido.builder()
                .referencia(request.getReferencia())
                .clienteEmail(request.getClienteEmail())
                .clienteNombre(request.getClienteNombre())
                .total(request.getTotal())
                .estado("Pendiente")
                .metodoPago(request.getMetodoPago())
                .build();

        if (request.getItems() != null) {
            List<PedidoItem> items = request.getItems().stream().map(i ->
                    PedidoItem.builder()
                            .pedido(pedido)
                            .productoId(i.getProductoId())
                            .nombre(i.getNombre())
                            .precio(i.getPrecio())
                            .cantidad(i.getCantidad())
                            .subtotal(i.getSubtotal())
                            .build()
            ).toList();
            pedido.setItems(items);
        }

        return toResponse(pedidoRepository.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listar(String email, boolean admin) {
        List<Pedido> pedidos = admin
                ? pedidoRepository.findAllByOrderByCreadoEnDesc()
                : pedidoRepository.findByClienteEmailOrderByCreadoEnDesc(email != null ? email : "");
        return pedidos.stream().map(this::toResponse).toList();
    }

    @Transactional
    public PedidoResponse actualizarEstado(String referencia, String nuevoEstado) {
        Pedido pedido = findByRef(referencia);

        List<String> validos = List.of("Pendiente", "En preparación", "Enviado", "Entregado", "Cancelado");
        if (!validos.contains(nuevoEstado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado no válido");
        }

        pedido.setEstado(nuevoEstado);
        return toResponse(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse confirmarPago(String referencia, boolean aprobado) {
        Pedido pedido = findByRef(referencia);

        if (!"Pendiente".equals(pedido.getEstado())) {
            return toResponse(pedido);
        }

        if (aprobado) {
            pedido.setEstado("En preparación");
            pedido.setPagoConfirmado(true);
            pedido.setFechaConfirmacion(LocalDateTime.now());
        } else {
            pedido.setEstado("Cancelado");
            pedido.setPagoConfirmado(false);
            pedido.setFechaConfirmacion(LocalDateTime.now());
        }

        return toResponse(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse actualizarWompiLinkId(String referencia, String wompiLinkId) {
        Pedido pedido = findByRef(referencia);
        pedido.setWompiLinkId(wompiLinkId);
        return toResponse(pedidoRepository.save(pedido));
    }

    private Pedido findByRef(String referencia) {
        return pedidoRepository.findByReferencia(referencia)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
    }

    private PedidoResponse toResponse(Pedido p) {
        PedidoResponse res = new PedidoResponse();
        res.setId(p.getId());
        res.setReferencia(p.getReferencia());
        res.setClienteEmail(p.getClienteEmail());
        res.setClienteNombre(p.getClienteNombre());
        res.setTotal(p.getTotal());
        res.setEstado(p.getEstado());
        res.setMetodoPago(p.getMetodoPago());
        res.setPagoConfirmado(p.getPagoConfirmado());
        res.setWompiLinkId(p.getWompiLinkId());
        res.setCreadoEn(p.getCreadoEn());
        res.setFechaConfirmacion(p.getFechaConfirmacion());

        if (p.getItems() != null) {
            res.setItems(p.getItems().stream().map(i -> {
                PedidoItemResponse ir = new PedidoItemResponse();
                ir.setId(i.getId());
                ir.setProductoId(i.getProductoId());
                ir.setNombre(i.getNombre());
                ir.setPrecio(i.getPrecio());
                ir.setCantidad(i.getCantidad());
                ir.setSubtotal(i.getSubtotal());
                return ir;
            }).toList());
        }

        return res;
    }
}
