package com.mycompany.web.dto;

import java.time.LocalDate;

public class PetDTO {
    private Long id;
    private String nombre;
    private String raza;
    private Integer edad;
    private String tipo;
    private Double peso;
    private LocalDate fechaIngreso;
    private String origen;
    private String genero;
    private Double precio;
    private String infoSalud;
    private String carnetVacunacion;

    public PetDTO() {}

    public PetDTO(Long id, String nombre, String raza, Integer edad, String tipo, Double peso, LocalDate fechaIngreso, String origen, String genero, Double precio, String infoSalud, String carnetVacunacion) {
        this.id = id;
        this.nombre = nombre;
        this.raza = raza;
        this.edad = edad;
        this.tipo = tipo;
        this.peso = peso;
        this.fechaIngreso = fechaIngreso;
        this.origen = origen;
        this.genero = genero;
        this.precio = precio;
        this.infoSalud = infoSalud;
        this.carnetVacunacion = carnetVacunacion;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getRaza() { return raza; }
    public void setRaza(String raza) { this.raza = raza; }
    public Integer getEdad() { return edad; }
    public void setEdad(Integer edad) { this.edad = edad; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public Double getPeso() { return peso; }
    public void setPeso(Double peso) { this.peso = peso; }
    public LocalDate getFechaIngreso() { return fechaIngreso; }
    public void setFechaIngreso(LocalDate fechaIngreso) { this.fechaIngreso = fechaIngreso; }
    public String getOrigen() { return origen; }
    public void setOrigen(String origen) { this.origen = origen; }
    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }
    public Double getPrecio() { return precio; }
    public void setPrecio(Double precio) { this.precio = precio; }
    public String getInfoSalud() { return infoSalud; }
    public void setInfoSalud(String infoSalud) { this.infoSalud = infoSalud; }
    public String getCarnetVacunacion() { return carnetVacunacion; }
    public void setCarnetVacunacion(String carnetVacunacion) { this.carnetVacunacion = carnetVacunacion; }
}
