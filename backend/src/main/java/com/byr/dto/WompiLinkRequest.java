package com.byr.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class WompiLinkRequest {

    @NotBlank(message = "El nombre del link es obligatorio")
    @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
    private String name;

    @Size(max = 255, message = "La descripción no puede superar 255 caracteres")
    private String description;

    @Min(value = 100, message = "El monto mínimo es 100 centavos (1 COP)")
    private Long amountInCents;

    @Size(max = 36, message = "El SKU no puede superar 36 caracteres")
    private String sku;

    @Size(max = 500, message = "La URL de redirección no puede superar 500 caracteres")
    private String redirectUrl;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getAmountInCents() { return amountInCents; }
    public void setAmountInCents(Long amountInCents) { this.amountInCents = amountInCents; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getRedirectUrl() { return redirectUrl; }
    public void setRedirectUrl(String redirectUrl) { this.redirectUrl = redirectUrl; }
}
