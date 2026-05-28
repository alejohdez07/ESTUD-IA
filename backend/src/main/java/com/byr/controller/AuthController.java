package com.byr.controller;

import com.byr.dto.LoginRequest;
import com.byr.dto.LoginResponse;
import com.byr.dto.ProfileRequest;
import com.byr.dto.RegisterRequest;
import com.byr.dto.UsuarioResponse;
import com.byr.security.JwtUtil;
import com.byr.security.SecurityUtils;
import com.byr.service.AuthService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final SecurityUtils securityUtils;

    public AuthController(AuthService authService, JwtUtil jwtUtil, SecurityUtils securityUtils) {
        this.authService = authService;
        this.jwtUtil = jwtUtil;
        this.securityUtils = securityUtils;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<UsuarioResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> me() {
        return ResponseEntity.ok(authService.me(securityUtils.getCurrentUsuario()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UsuarioResponse> updateProfile(@Valid @RequestBody ProfileRequest request) {
        return ResponseEntity.ok(authService.updateProfile(request, securityUtils.getCurrentUsuario()));
    }

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Token requerido"));
        }
        String token = authHeader.substring(7);
        if (!jwtUtil.isTokenValid(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Token inválido o expirado"));
        }
        Claims claims = jwtUtil.extractClaims(token);
        return ResponseEntity.ok(Map.of(
                "userId", claims.get("userId"),
                "email", claims.getSubject(),
                "rol", claims.get("rol"),
                "permisos", claims.get("permisos")
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        return ResponseEntity.ok(Map.of("message", "Sesión cerrada. Elimina el token en el cliente."));
    }
}
