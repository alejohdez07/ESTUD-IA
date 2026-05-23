package com.ruta96.service;

import com.ruta96.dto.CotizacionRequest;
import com.ruta96.entity.Cotizacion;
import com.ruta96.repository.CotizacionRepository;
import org.springframework.stereotype.Service;

@Service
public class CotizacionService {

    private final CotizacionRepository cotizacionRepository;

    public CotizacionService(CotizacionRepository cotizacionRepository) {
        this.cotizacionRepository = cotizacionRepository;
    }

    public Cotizacion create(CotizacionRequest request) {
        Cotizacion cotizacion = Cotizacion.builder()
                .nombre(request.getNombre())
                .empresa(request.getEmpresa())
                .correo(request.getCorreo())
                .telefono(request.getTelefono())
                .mensaje(request.getMensaje())
                .build();
        return cotizacionRepository.save(cotizacion);
    }
}
