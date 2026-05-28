package com.ruta96.controller;

import com.ruta96.dto.CotizacionRequest;
import com.ruta96.entity.Cotizacion;
import com.ruta96.service.CotizacionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cotizaciones")
public class CotizacionController {

    private final CotizacionService cotizacionService;

    public CotizacionController(CotizacionService cotizacionService) {
        this.cotizacionService = cotizacionService;
    }

    /** POST /api/cotizaciones — endpoint público */
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CotizacionRequest request) {
        Cotizacion cotizacion = cotizacionService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Cotización recibida. Nos pondremos en contacto pronto.",
                "id", cotizacion.getId()
        ));
    }
}
