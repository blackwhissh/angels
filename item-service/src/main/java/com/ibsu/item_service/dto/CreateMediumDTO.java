package com.ibsu.item_service.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateMediumDTO {
    @NotBlank(message = "Name is required")
    private String name;

    private Boolean active = true;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}


