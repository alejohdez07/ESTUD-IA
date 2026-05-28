package com.byr.service;

import com.byr.dto.UsuarioRequest;
import com.byr.dto.UsuarioResponse;
import com.byr.entity.Rol;
import com.byr.entity.Usuario;
import com.byr.repository.RolRepository;
import com.byr.repository.UsuarioRepository;
import com.byr.util.RolMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          RolRepository rolRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAllDetailed().stream()
                .map(UsuarioMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioMapper.toResponse(findById(id));
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest request, Usuario admin) {
        validatePasswordIfPresent(request.getPassword(), true);

        if (usuarioRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado");
        }

        Rol rol = findRol(request.getRol());
        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre().trim())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .telefono(trim(request.getTelefono()))
                .direccion(trim(request.getDireccion()))
                .rol(rol)
                .activo(true)
                .build();

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest request, Usuario admin) {
        Usuario usuario = findById(id);

        if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(request.getEmail().trim(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado");
        }

        if (admin.getId().equals(id) && !"ADMINISTRADOR".equals(RolMapper.toDbCodigo(request.getRol()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes cambiar tu propio rol de administrador");
        }

        if ("ADMINISTRADOR".equals(usuario.getRol().getCodigo())
                && !"ADMINISTRADOR".equals(RolMapper.toDbCodigo(request.getRol()))) {
            long admins = usuarioRepository.countActiveAdministrators();
            if (admins <= 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe existir al menos un administrador activo");
            }
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            validatePasswordIfPresent(request.getPassword(), false);
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        usuario.setNombre(request.getNombre().trim());
        usuario.setEmail(request.getEmail().trim().toLowerCase());
        usuario.setTelefono(trim(request.getTelefono()));
        usuario.setDireccion(trim(request.getDireccion()));
        usuario.setRol(findRol(request.getRol()));

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void eliminar(Long id, Usuario admin) {
        if (admin.getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propio usuario administrador");
        }

        Usuario usuario = findById(id);
        if ("ADMINISTRADOR".equals(usuario.getRol().getCodigo())) {
            long admins = usuarioRepository.countActiveAdministrators();
            if (admins <= 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe existir al menos un administrador activo");
            }
        }

        usuarioRepository.delete(usuario);
    }

    private Usuario findById(Long id) {
        return usuarioRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    private Rol findRol(String rolInput) {
        String codigo = RolMapper.toDbCodigo(rolInput);
        return rolRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol no encontrado: " + codigo));
    }

    private static void validatePasswordIfPresent(String password, boolean required) {
        if (password == null || password.isBlank()) {
            if (required) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es obligatoria");
            }
            return;
        }
        if (!password.matches("^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un símbolo");
        }
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }
}
