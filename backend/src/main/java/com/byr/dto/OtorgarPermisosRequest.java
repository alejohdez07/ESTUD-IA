package com.byr.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class OtorgarPermisosRequest {

    @NotEmpty
    private List<String> permisoCodigos;
}
