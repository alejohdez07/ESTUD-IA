package com.ruta96.controller;

import com.ruta96.dto.ProductoDto;
import com.ruta96.entity.Producto;
import com.ruta96.service.ProductoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    /** GET /api/productos?q=busqueda */
    @GetMapping
    public ResponseEntity<List<Producto>> getAll(@RequestParam(required = false) String q) {
        List<Producto> result = (q != null && !q.isBlank())
                ? productoService.search(q)
                : productoService.getAll();
        return ResponseEntity.ok(result);
    }

    /** GET /api/productos/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Producto> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(productoService.getById(id));
    }

    /** POST /api/productos  — requiere ADMIN */
    @PostMapping
    public ResponseEntity<Producto> create(@Valid @RequestBody ProductoDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.create(dto));
    }

    /** PUT /api/productos/{id}  — requiere ADMIN */
    @PutMapping("/{id}")
    public ResponseEntity<Producto> update(@PathVariable Integer id, @Valid @RequestBody ProductoDto dto) {
        return ResponseEntity.ok(productoService.update(id, dto));
    }

    /** DELETE /api/productos/{id}  — soft delete, requiere ADMIN */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        productoService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Producto eliminado correctamente"));
    }
}
