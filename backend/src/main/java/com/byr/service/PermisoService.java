package com.byr.service;

import com.byr.dto.OtorgarPermisosRequest;
import com.byr.dto.PermisoResponse;
import com.byr.dto.UsuarioResponse;
import com.byr.entity.Permiso;
import com.byr.entity.Usuario;
import com.byr.repository.PermisoRepository;
import com.byr.repository.UsuarioRepository;
import com.byr.util.PermisoResolver;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class PermisoService {

    private final PermisoRepository permisoRepository;
    private final UsuarioRepository usuarioRepository;

    public PermisoService(PermisoRepository permisoRepository, UsuarioRepository usuarioRepository) {
        this.permisoRepository = permisoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<PermisoResponse> listarTodos() {
        return permisoRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> permisosDeUsuario(Long usuarioId) {
        Usuario usuario = findUsuario(usuarioId);
        return PermisoResolver.resolveSortedList(usuario);
    }

    @Transactional
    public UsuarioResponse otorgarPermisos(Long usuarioId, OtorgarPermisosRequest request) {
        Usuario usuario = findUsuario(usuarioId);
        List<Permiso> nuevos = permisoRepository.findByCodigoIn(request.getPermisoCodigos());

        if (nuevos.size() != request.getPermisoCodigos().size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uno o más permisos no existen");
        }

        Set<Permiso> extras = new HashSet<>(usuario.getPermisosExtra());
        extras.addAll(nuevos);
        usuario.setPermisosExtra(extras);

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse revocarPermiso(Long usuarioId, String permisoCodigo) {
        Usuario usuario = findUsuario(usuarioId);
        usuario.getPermisosExtra().removeIf(p -> p.getCodigo().equalsIgnoreCase(permisoCodigo));
        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse reemplazarPermisosExtra(Long usuarioId, OtorgarPermisosRequest request) {
        Usuario usuario = findUsuario(usuarioId);
        List<Permiso> permisos = permisoRepository.findByCodigoIn(request.getPermisoCodigos());

        if (permisos.size() != request.getPermisoCodigos().size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uno o más permisos no existen");
        }

        usuario.setPermisosExtra(new HashSet<>(permisos));
        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    private Usuario findUsuario(Long id) {
        return usuarioRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    private PermisoResponse toResponse(Permiso permiso) {
        return PermisoResponse.builder()
                .id(permiso.getId())
                .codigo(permiso.getCodigo())
                .nombre(permiso.getNombre())
                .descripcion(permiso.getDescripcion())
                .modulo(permiso.getModulo())
                .build();
    }
}
