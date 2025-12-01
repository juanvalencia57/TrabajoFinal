package com.mycompany.web.dao;

import com.mycompany.web.db.DB;
import com.mycompany.web.dto.PetDTO;

import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import jakarta.servlet.http.HttpServletRequest;

public class PetDAO {

    public void create(PetDTO p) {
        String sql = "INSERT INTO PETS (NOMBRE, RAZA, EDAD, TIPO, PESO, FECHA_INGRESO, ORIGEN, GENERO, PRECIO, INFO_SALUD, CARNET_VACUNACION) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, p.getNombre());
            ps.setString(2, p.getRaza());
            if (p.getEdad() != null) ps.setInt(3, p.getEdad()); else ps.setNull(3, Types.INTEGER);
            ps.setString(4, p.getTipo());
            if (p.getPeso() != null) ps.setDouble(5, p.getPeso()); else ps.setNull(5, Types.DOUBLE);
            if (p.getFechaIngreso() != null) ps.setDate(6, Date.valueOf(p.getFechaIngreso())); else ps.setNull(6, Types.DATE);
            ps.setString(7, p.getOrigen());
            ps.setString(8, p.getGenero());
            if (p.getPrecio() != null) ps.setDouble(9, p.getPrecio()); else ps.setNull(9, Types.DOUBLE);
            ps.setString(10, p.getInfoSalud());
            ps.setString(11, p.getCarnetVacunacion());
            ps.executeUpdate();
            try (ResultSet rs = ps.getGeneratedKeys()) {
                if (rs.next()) {
                    p.setId(rs.getLong(1));
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public void update(PetDTO p) {
        String sql = "UPDATE PETS SET NOMBRE=?, RAZA=?, EDAD=?, TIPO=?, PESO=?, FECHA_INGRESO=?, ORIGEN=?, GENERO=?, PRECIO=?, INFO_SALUD=?, CARNET_VACUNACION=? WHERE ID=?";
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, p.getNombre());
            ps.setString(2, p.getRaza());
            if (p.getEdad() != null) ps.setInt(3, p.getEdad()); else ps.setNull(3, Types.INTEGER);
            ps.setString(4, p.getTipo());
            if (p.getPeso() != null) ps.setDouble(5, p.getPeso()); else ps.setNull(5, Types.DOUBLE);
            if (p.getFechaIngreso() != null) ps.setDate(6, Date.valueOf(p.getFechaIngreso())); else ps.setNull(6, Types.DATE);
            ps.setString(7, p.getOrigen());
            ps.setString(8, p.getGenero());
            if (p.getPrecio() != null) ps.setDouble(9, p.getPrecio()); else ps.setNull(9, Types.DOUBLE);
            ps.setString(10, p.getInfoSalud());
            ps.setString(11, p.getCarnetVacunacion());
            ps.setLong(12, p.getId());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public void delete(Long id) {
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement("DELETE FROM PETS WHERE ID=?")) {
            ps.setLong(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public PetDTO find(Long id) {
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM PETS WHERE ID=?")) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return map(rs);
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return null;
    }

    public List<PetDTO> list(String nombre, String tipo, String origen, String genero) {
        StringBuilder sb = new StringBuilder("SELECT * FROM PETS WHERE 1=1");
        List<Object> params = new ArrayList<>();
        if (nombre != null && !nombre.isBlank()) { sb.append(" AND LOWER(NOMBRE) LIKE ?"); params.add("%"+nombre.toLowerCase()+"%"); }
        if (tipo != null && !tipo.isBlank()) { sb.append(" AND LOWER(TIPO) LIKE ?"); params.add("%"+tipo.toLowerCase()+"%"); }
        if (origen != null && !origen.isBlank()) { sb.append(" AND LOWER(ORIGEN) LIKE ?"); params.add("%"+origen.toLowerCase()+"%"); }
        if (genero != null && !genero.isBlank()) { sb.append(" AND LOWER(GENERO) LIKE ?"); params.add("%"+genero.toLowerCase()+"%"); }
        sb.append(" ORDER BY ID DESC");
        List<PetDTO> out = new ArrayList<>();
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement(sb.toString())) {
            for (int i = 0; i < params.size(); i++) ps.setObject(i+1, params.get(i));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) out.add(map(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return out;
    }

    private PetDTO map(ResultSet rs) throws SQLException {
        PetDTO p = new PetDTO();
        p.setId(rs.getLong("ID"));
        p.setNombre(rs.getString("NOMBRE"));
        p.setRaza(rs.getString("RAZA"));
        int edad = rs.getInt("EDAD");
        if (!rs.wasNull()) p.setEdad(edad);
        p.setTipo(rs.getString("TIPO"));
        double peso = rs.getDouble("PESO");
        if (!rs.wasNull()) p.setPeso(peso);
        Date fi = rs.getDate("FECHA_INGRESO");
        if (fi != null) p.setFechaIngreso(fi.toLocalDate());
        p.setOrigen(rs.getString("ORIGEN"));
        p.setGenero(rs.getString("GENERO"));
        double precio = rs.getDouble("PRECIO");
        if (!rs.wasNull()) p.setPrecio(precio);
        p.setInfoSalud(rs.getString("INFO_SALUD"));
        p.setCarnetVacunacion(rs.getString("CARNET_VACUNACION"));
        return p;
    }

    public PetDTO fromRequest(HttpServletRequest req) {
        PetDTO p = new PetDTO();
        String idStr = req.getParameter("id");
        if (idStr != null && !idStr.isBlank()) p.setId(Long.valueOf(idStr));
        // Allow alternative fields coming from SPA front
        p.setNombre(opt(req, "nombre", "name"));
        p.setRaza(opt(req, "raza", "breed"));
        String edadStr = opt(req, "edad", "age");
        if (edadStr != null && !edadStr.isBlank()) p.setEdad(Integer.valueOf(edadStr));
        p.setTipo(opt(req, "tipo", "type", "typeOther"));
        String pesoStr = opt(req, "peso", "weight");
        if (pesoStr != null && !pesoStr.isBlank()) p.setPeso(Double.valueOf(pesoStr.replace(',', '.')));
        String fechaStr = opt(req, "fechaIngreso", "admissionDate");
        if (fechaStr != null && !fechaStr.isBlank()) {
            // support yyyy-MM-dd and dd/MM/yyyy
            if (fechaStr.matches("\\d{4}-\\d{2}-\\d{2}")) {
                p.setFechaIngreso(LocalDate.parse(fechaStr));
            } else if (fechaStr.matches("\\d{2}/\\d{2}/\\d{4}")) {
                String[] parts = fechaStr.split("/");
                p.setFechaIngreso(LocalDate.of(Integer.parseInt(parts[2]), Integer.parseInt(parts[1]), Integer.parseInt(parts[0])));
            }
        }
        p.setOrigen(opt(req, "origen", "origin"));
        p.setGenero(opt(req, "genero", "gender"));
        String precioStr = opt(req, "precio", "price");
        if (precioStr != null && !precioStr.isBlank()) p.setPrecio(Double.valueOf(precioStr.replace(',', '.')));
        p.setInfoSalud(opt(req, "infoSalud", "medicalNotes"));
        p.setCarnetVacunacion(opt(req, "carnetVacunacion", "careHistory"));
        return p;
    }

    private String opt(HttpServletRequest req, String... keys) {
        for (String k : keys) {
            String v = req.getParameter(k);
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }
}
