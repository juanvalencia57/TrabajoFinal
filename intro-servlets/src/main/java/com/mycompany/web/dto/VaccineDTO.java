package com.mycompany.web.dto;

import java.time.LocalDate;

public class VaccineDTO {
    private Long id;
    private Long petId;
    private String nombre;
    private LocalDate fechaAplicada;
    private LocalDate proximaFecha;
    private String veterinario;
    private String observaciones;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPetId() { return petId; }
    public void setPetId(Long petId) { this.petId = petId; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public LocalDate getFechaAplicada() { return fechaAplicada; }
    public void setFechaAplicada(LocalDate fechaAplicada) { this.fechaAplicada = fechaAplicada; }
    public LocalDate getProximaFecha() { return proximaFecha; }
    public void setProximaFecha(LocalDate proximaFecha) { this.proximaFecha = proximaFecha; }
    public String getVeterinario() { return veterinario; }
    public void setVeterinario(String veterinario) { this.veterinario = veterinario; }
    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }
}