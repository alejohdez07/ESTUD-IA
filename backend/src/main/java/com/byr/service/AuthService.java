package com.byr.service;

import com.byr.dto.LoginRequest;
import com.byr.dto.LoginResponse;
import com.byr.dto.ProfileRequest;
import com.byr.dto.RegisterRequest;
import com.byr.dto.UsuarioResponse;
import com.byr.entity.Rol;
import com.byr.entity.Usuario;
import com.byr.repository.RolRepository;
import com.byr.repository.UsuarioRepository;
import com.byr.security.JwtUtil;
import com.byr.util.PermisoResolver;
import com.byr.util.RolMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthService(UsuarioRepository usuarioRepository,
                       RolRepository rolRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       AuthenticationManager authenticationManager) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim(), request.getPassword())
        );

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas"));

        if (!Boolean.TRUE.equals(usuario.getActivo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cuenta inactiva");
        }

        var permisos = PermisoResolver.resolveSortedList(usuario);
        String rolFrontend = RolMapper.toFrontendCodigo(usuario.getRol().getCodigo());
        String token = jwtUtil.generateToken(usuario.getId(), usuario.getEmail(), rolFrontend, permisos);

        return LoginResponse.builder()
                .token(token)
                .userId(usuario.getId())
                .nombre(usuario.getNombre())
                .email(usuario.getEmail())
                .rol(rolFrontend)
                .permisos(permisos)
                .build();
    }

    public UsuarioResponse register(RegisterRequest request) {
        validateStrongPassword(request.getPassword());

        if (usuarioRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }

        Rol rolUsuario = rolRepository.findByCodigo("USUARIO")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Rol USUARIO no configurado en BD"));

        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre().trim())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .telefono(trimOrNull(request.getTelefono()))
                .direccion(trimOrNull(request.getDireccion()))
                .rol(rolUsuario)
                .activo(true)
                .build();

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    public UsuarioResponse me(Usuario usuario) {
        return UsuarioMapper.toResponse(usuario);
    }

    @Transactional
    public UsuarioResponse updateProfile(ProfileRequest request, Usuario usuario) {
        if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(request.getEmail().trim(), usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado");
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            validateStrongPassword(request.getPassword());
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        usuario.setNombre(request.getNombre().trim());
        usuario.setEmail(request.getEmail().trim().toLowerCase());
        usuario.setTelefono(trimOrNull(request.getTelefono()));
        usuario.setDireccion(trimOrNull(request.getDireccion()));

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    private static void validateStrongPassword(String password) {
        if (password == null || !password.matches("^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un símbolo");
        }
    }

    private static String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
