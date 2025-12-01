package com.mycompany.web.dao;

import com.mycompany.web.db.DB;
import com.mycompany.web.dto.VaccineDTO;

import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class VaccineDAO {
    public void create(VaccineDTO v) {
        String sql = "INSERT INTO VACCINES (PET_ID, NOMBRE, FECHA_APLICACION, PROXIMA_FECHA, VETERINARIO, OBSERVACIONES) VALUES (?,?,?,?,?,?)";
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, v.getPetId());
            ps.setString(2, v.getNombre());
            if (v.getFechaAplicada()!=null) ps.setDate(3, Date.valueOf(v.getFechaAplicada())); else ps.setNull(3, Types.DATE);
            if (v.getProximaFecha()!=null) ps.setDate(4, Date.valueOf(v.getProximaFecha())); else ps.setNull(4, Types.DATE);
            ps.setString(5, v.getVeterinario());
            ps.setString(6, v.getObservaciones());
            ps.executeUpdate();
            try (ResultSet rs = ps.getGeneratedKeys()) {
                if (rs.next()) {
                    v.setId(rs.getLong(1));
                }
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    public void update(VaccineDTO v) {
        String sql = "UPDATE VACCINES SET NOMBRE=?, FECHA_APLICACION=?, PROXIMA_FECHA=?, VETERINARIO=?, OBSERVACIONES=? WHERE ID=?";
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, v.getNombre());
            if (v.getFechaAplicada()!=null) ps.setDate(2, Date.valueOf(v.getFechaAplicada())); else ps.setNull(2, Types.DATE);
            if (v.getProximaFecha()!=null) ps.setDate(3, Date.valueOf(v.getProximaFecha())); else ps.setNull(3, Types.DATE);
            ps.setString(4, v.getVeterinario());
            ps.setString(5, v.getObservaciones());
            ps.setLong(6, v.getId());
            ps.executeUpdate();
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    public void delete(Long id) {
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement("DELETE FROM VACCINES WHERE ID=?")) {
            ps.setLong(1, id);
            ps.executeUpdate();
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    public VaccineDTO find(Long id) {
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM VACCINES WHERE ID=?")) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return map(rs);
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return null;
    }

    public List<VaccineDTO> listByPet(Long petId) {
        List<VaccineDTO> out = new ArrayList<>();
        try (Connection c = DB.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM VACCINES WHERE PET_ID=? ORDER BY ID DESC")) {
            ps.setLong(1, petId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) out.add(map(rs));
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return out;
    }

    private VaccineDTO map(ResultSet rs) throws SQLException {
        VaccineDTO v = new VaccineDTO();
        v.setId(rs.getLong("ID"));
        v.setPetId(rs.getLong("PET_ID"));
        v.setNombre(rs.getString("NOMBRE"));
        Date fa = rs.getDate("FECHA_APLICACION"); if (fa!=null) v.setFechaAplicada(fa.toLocalDate());
        Date pn = rs.getDate("PROXIMA_FECHA"); if (pn!=null) v.setProximaFecha(pn.toLocalDate());
        v.setVeterinario(rs.getString("VETERINARIO"));
        v.setObservaciones(rs.getString("OBSERVACIONES"));
        return v;
    }

    public VaccineDTO fromRequest(jakarta.servlet.http.HttpServletRequest req) {
        VaccineDTO v = new VaccineDTO();
        String idStr = req.getParameter("id"); if (idStr!=null && !idStr.isBlank()) v.setId(Long.valueOf(idStr));
        String petId = req.getParameter("petId"); if (petId!=null && !petId.isBlank()) v.setPetId(Long.valueOf(petId));
        v.setNombre(req.getParameter("nombre"));
        // Accept multiple parameter aliases for date fields to match different frontends
        String fa = firstNonBlank(req.getParameter("fechaAplicada"), req.getParameter("fechaAplicacion"), req.getParameter("date"));
        if (fa!=null) v.setFechaAplicada(LocalDate.parse(fa));
        String pf = firstNonBlank(req.getParameter("proximaFecha"), req.getParameter("nextDate"));
        if (pf!=null) v.setProximaFecha(LocalDate.parse(pf));
        v.setVeterinario(req.getParameter("veterinario"));
        String notes = firstNonBlank(req.getParameter("observaciones"), req.getParameter("notes"));
        v.setObservaciones(notes);
        return v;
    }

    private String firstNonBlank(String... vals) {
        if (vals==null) return null;
        for (String s : vals) {
            if (s!=null && !s.isBlank()) return s;
        }
        return null;
    }
}