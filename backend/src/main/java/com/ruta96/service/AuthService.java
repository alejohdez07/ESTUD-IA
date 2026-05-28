package com.ruta96.service;

import com.ruta96.dto.LoginRequest;
import com.ruta96.dto.LoginResponse;
import com.ruta96.dto.RegisterRequest;
import com.ruta96.entity.Usuario;
import com.ruta96.repository.UsuarioRepository;
import com.ruta96.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       AuthenticationManager authenticationManager) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsuario(), request.getContrasena())
        );
        Usuario usuario = usuarioRepository.findByUsuario(request.getUsuario())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));
        if (!usuario.getActivo()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cuenta inactiva");
        }
        String token = jwtUtil.generateToken(usuario.getId(), usuario.getUsuario(), usuario.getRol().name());
        return new LoginResponse(token, usuario.getId(), usuario.getUsuario(), usuario.getRol().name());
    }

    public Usuario register(RegisterRequest request) {
        if (usuarioRepository.existsByUsuario(request.getUsuario())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre de usuario ya está en uso");
        }
        if (request.getCorreo() != null && !request.getCorreo().isBlank()
                && usuarioRepository.existsByCorreo(request.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está en uso");
        }
        Usuario usuario = Usuario.builder()
                .usuario(request.getUsuario())
                .contrasena(passwordEncoder.encode(request.getContrasena()))
                .correo(request.getCorreo())
                .nombreCompleto(request.getNombreCompleto())
                .telefono(request.getTelefono())
                .empresa(request.getEmpresa())
                .rol(Usuario.Rol.usuario)
                .build();
        return usuarioRepository.save(usuario);
    }
}
