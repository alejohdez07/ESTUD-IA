package com.byr.dto;

public class WompiLinkResponse {

    private String linkId;
    private String checkoutUrl;

    public WompiLinkResponse(String linkId, String checkoutUrl) {
        this.linkId = linkId;
        this.checkoutUrl = checkoutUrl;
    }

    public String getLinkId() { return linkId; }
    public String getCheckoutUrl() { return checkoutUrl; }
}
