package com.mycompany.web.servlets;

import com.mycompany.web.dao.PetDAO;
import com.mycompany.web.dto.PetDTO;
import com.mycompany.web.dao.VaccineDAO;
import com.mycompany.web.dto.VaccineDTO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.OutputStream;
import java.util.List;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

@WebServlet(name = "PetServlet", urlPatterns = {"/pets"})
public class PetServlet extends HttpServlet {
    private final PetDAO dao = new PetDAO();
    private final VaccineDAO vaccineDao = new VaccineDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        if (action == null || action.equals("list")) {
            // If JSON requested, return data for SPA front
            if ("json".equals(req.getParameter("format"))) { writeListJson(req, resp); return; }
            // Show SPA front by default
            if (!"1".equals(req.getParameter("raw"))) { resp.sendRedirect("pet-registry/index.html"); return; }
            list(req, resp);
        } else if ("edit".equals(action)) {
            if ("json".equals(req.getParameter("format"))) { writePetJson(req, resp); return; }
            edit(req, resp);
        } else if ("delete".equals(action)) {
            delete(req, resp);
        } else if ("pdf".equals(action)) {
            exportPdf(req, resp);
        } else if ("pdfVaccines".equals(action)) {
            exportVaccinesPdf(req, resp);
        } else if ("new".equals(action)) {
            if (!"1".equals(req.getParameter("raw"))) { resp.sendRedirect("pet-registry/index.html?view=register"); return; }
            req.getRequestDispatcher("pet-form.jsp").forward(req, resp);
        } else {
            resp.sendError(404);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        if (action == null) action = "create";
        if ("create".equals(action)) {
            PetDTO p = dao.fromRequest(req);
            dao.create(p);
            if ("json".equals(req.getParameter("format"))) {
                resp.setContentType("application/json; charset=UTF-8");
                resp.getWriter().write("{\"ok\":true,\"id\":" + (p.getId()==null?"null":p.getId()) + "}");
            }
            else { resp.sendRedirect("pets?action=list"); }
        } else if ("update".equals(action)) {
            PetDTO p = dao.fromRequest(req);
            dao.update(p);
            if ("json".equals(req.getParameter("format"))) { resp.setContentType("application/json"); resp.getWriter().write("{\"ok\":true}"); }
            else { resp.sendRedirect("pets?action=list"); }
        } else {
            resp.sendError(400);
        }
    }

    private void list(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String nombre = req.getParameter("fnombre");
        String tipo = req.getParameter("ftipo");
        String origen = req.getParameter("forigen");
        String genero = req.getParameter("fgenero");
        List<PetDTO> pets = dao.list(nombre, tipo, origen, genero);
        req.setAttribute("pets", pets);
        req.getRequestDispatcher("pet-list.jsp").forward(req, resp);
    }

    private void writeListJson(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String nombre = req.getParameter("fnombre");
        String tipo = req.getParameter("ftipo");
        String origen = req.getParameter("forigen");
        String genero = req.getParameter("fgenero");
        List<PetDTO> pets = dao.list(nombre, tipo, origen, genero);
        resp.setContentType("application/json; charset=UTF-8");
                StringBuilder sb = new StringBuilder();
        sb.append("[");
        for (int i=0;i<pets.size();i++){
            PetDTO p = pets.get(i);
            if (i>0) sb.append(',');
                        sb.append('{')
              .append("\"id\":").append(p.getId()==null?"null":p.getId())
              .append(",\"name\":\"").append(escape(p.getNombre())).append('\"')
              .append(",\"breed\":\"").append(escape(p.getRaza())).append('\"')
              .append(",\"age\":").append(p.getEdad()==null?"null":p.getEdad())
              .append(",\"type\":\"").append(escape(p.getTipo())).append('\"')
              .append(",\"gender\":\"").append(escape(p.getGenero())).append('\"')
              .append(",\"origin\":\"").append(escape(p.getOrigen())).append('\"')
              .append(",\"admissionDate\":\"").append(p.getFechaIngreso()==null?"":p.getFechaIngreso().toString()).append('\"')
              .append(",\"price\":").append(p.getPrecio()==null?"null":p.getPrecio())
              .append(",\"weight\":").append(p.getPeso()==null?"null":p.getPeso())
                            .append(",\"medicalNotes\":\"").append(escape(p.getInfoSalud())).append('\"');

                        // Attach vaccines array for SPA
                        List<VaccineDTO> vacs = vaccineDao.listByPet(p.getId());
                        sb.append(",\"vaccines\":[");
                        for (int j=0;j<vacs.size();j++){
                                VaccineDTO v = vacs.get(j);
                                if (j>0) sb.append(',');
                                sb.append('{')
                                    .append("\"id\":").append(v.getId()==null?"null":v.getId())
                                    .append(",\"petId\":").append(v.getPetId()==null?"null":v.getPetId())
                                    .append(",\"name\":\"").append(escape(v.getNombre())).append('\"')
                                    .append(",\"date\":\"").append(v.getFechaAplicada()==null?"":v.getFechaAplicada()).append('\"')
                                    .append(",\"nextDate\":\"").append(v.getProximaFecha()==null?"":v.getProximaFecha()).append('\"')
                                    .append(",\"vet\":\"").append(escape(v.getVeterinario())).append('\"')
                                    .append(",\"notes\":\"").append(escape(v.getObservaciones())).append('\"')
                                    .append('}');
                        }
                        sb.append(']')
                            .append('}');
        }
        sb.append(']');
        resp.getWriter().write(sb.toString());
    }

    private String escape(String s){ if (s==null) return ""; return s.replace("\\","\\\\").replace("\"","\\\""); }

        private void writePetJson(HttpServletRequest req, HttpServletResponse resp) throws IOException {
                String idStr = req.getParameter("id");
                if (idStr == null) { resp.sendError(400, "Missing id"); return; }
                PetDTO p = dao.find(Long.valueOf(idStr));
                if (p == null) { resp.sendError(404, "Not found"); return; }
                resp.setContentType("application/json; charset=UTF-8");
                StringBuilder sb = new StringBuilder();
                sb.append('{')
                    .append("\"id\":").append(p.getId()==null?"null":p.getId())
                    .append(",\"name\":\"").append(escape(p.getNombre())).append('"')
                    .append(",\"breed\":\"").append(escape(p.getRaza())).append('"')
                    .append(",\"age\":").append(p.getEdad()==null?"null":p.getEdad())
                    .append(",\"type\":\"").append(escape(p.getTipo())).append('"')
                    .append(",\"gender\":\"").append(escape(p.getGenero())).append('"')
                    .append(",\"origin\":\"").append(escape(p.getOrigen())).append('"')
                    .append(",\"admissionDate\":\"").append(p.getFechaIngreso()==null?"":p.getFechaIngreso().toString()).append('"')
                    .append(",\"price\":").append(p.getPrecio()==null?"null":p.getPrecio())
                    .append(",\"weight\":").append(p.getPeso()==null?"null":p.getPeso())
                    .append(",\"medicalNotes\":\"").append(escape(p.getInfoSalud())).append('"')
                    .append(",\"careHistory\":\"").append(escape(p.getCarnetVacunacion())).append('"');
                // attach vaccines for a single pet
                List<VaccineDTO> vacs = vaccineDao.listByPet(p.getId());
                sb.append(",\"vaccines\":[");
                for (int j=0;j<vacs.size();j++){
                    VaccineDTO v = vacs.get(j);
                    if (j>0) sb.append(',');
                    sb.append('{')
                        .append("\"id\":").append(v.getId()==null?"null":v.getId())
                        .append(",\"petId\":").append(v.getPetId()==null?"null":v.getPetId())
                        .append(",\"name\":\"").append(escape(v.getNombre())).append('"')
                        .append(",\"date\":\"").append(v.getFechaAplicada()==null?"":v.getFechaAplicada()).append('"')
                        .append(",\"nextDate\":\"").append(v.getProximaFecha()==null?"":v.getProximaFecha()).append('"')
                        .append(",\"vet\":\"").append(escape(v.getVeterinario())).append('"')
                        .append(",\"notes\":\"").append(escape(v.getObservaciones())).append('"')
                        .append('}');
                }
                sb.append(']');
                sb.append('}');
                resp.getWriter().write(sb.toString());
        }

    private void edit(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String idStr = req.getParameter("id");
        if (idStr == null) { resp.sendRedirect("pets?action=list"); return; }
        PetDTO p = dao.find(Long.valueOf(idStr));
        if (p == null) { resp.sendRedirect("pets?action=list"); return; }
        req.setAttribute("pet", p);
        req.getRequestDispatcher("pet-form.jsp").forward(req, resp);
    }

    private void delete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String idStr = req.getParameter("id");
        if (idStr != null) dao.delete(Long.valueOf(idStr));
        resp.sendRedirect("pets?action=list");
    }

    private void exportPdf(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        List<PetDTO> pets = dao.list(req.getParameter("fnombre"), req.getParameter("ftipo"), req.getParameter("forigen"), req.getParameter("fgenero"));
        String disposition = req.getParameter("view") != null ? "inline" : "attachment"; // use view=1 to open in browser

        // Render PDF into memory first to set Content-Length
        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
        try {
            Document doc = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(doc, baos);
            doc.open();
            doc.add(new Paragraph("Listado de Mascotas"));
            PdfPTable table = new PdfPTable(11);
            table.addCell("ID");
            table.addCell("Nombre");
            table.addCell("Raza");
            table.addCell("Edad");
            table.addCell("Tipo");
            table.addCell("Peso");
            table.addCell("Fecha Ingreso");
            table.addCell("Origen");
            table.addCell("Genero");
            table.addCell("Precio");
            table.addCell("Salud");
            for (PetDTO p : pets) {
                table.addCell(String.valueOf(p.getId()));
                table.addCell(nullSafe(p.getNombre()));
                table.addCell(nullSafe(p.getRaza()));
                table.addCell(p.getEdad()==null?"":String.valueOf(p.getEdad()));
                table.addCell(nullSafe(p.getTipo()));
                table.addCell(p.getPeso()==null?"":String.valueOf(p.getPeso()));
                table.addCell(p.getFechaIngreso()==null?"":p.getFechaIngreso().toString());
                table.addCell(nullSafe(p.getOrigen()));
                table.addCell(nullSafe(p.getGenero()));
                table.addCell(p.getPrecio()==null?"":String.valueOf(p.getPrecio()));
                table.addCell(shorten(nullSafe(p.getInfoSalud()), 40));
            }
            doc.add(table);
            doc.close();
        } catch (DocumentException e) {
            throw new IOException(e);
        }

        byte[] bytes = baos.toByteArray();
        resp.setContentType("application/pdf");
        resp.setHeader("Content-Disposition", disposition + "; filename=mascotas.pdf");
        resp.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
        resp.setHeader("Pragma", "no-cache");
        resp.setContentLength(bytes.length);

        try (OutputStream os = resp.getOutputStream()) {
            os.write(bytes);
            os.flush();
        }
    }

    private void exportVaccinesPdf(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        List<PetDTO> pets = dao.list(req.getParameter("fnombre"), req.getParameter("ftipo"), req.getParameter("forigen"), req.getParameter("fgenero"));
        String disposition = req.getParameter("view") != null ? "inline" : "attachment";

        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
        try {
            Document doc = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(doc, baos);
            doc.open();
            doc.add(new Paragraph("Listado de Vacunas por Mascota"));
            PdfPTable table = new PdfPTable(8);
            table.addCell("Mascota ID");
            table.addCell("Nombre Mascota");
            table.addCell("Vacuna");
            table.addCell("Fecha Aplicación");
            table.addCell("Próxima Fecha");
            table.addCell("Veterinario");
            table.addCell("Obs.");
            table.addCell("Fecha Ingreso");
            for (PetDTO p : pets) {
                List<VaccineDTO> vacs = vaccineDao.listByPet(p.getId());
                if (vacs.isEmpty()) {
                    // Optionally include pets sin vacunas (una fila vacía)
                    table.addCell(String.valueOf(p.getId()));
                    table.addCell(nullSafe(p.getNombre()));
                    table.addCell("-");
                    table.addCell("-");
                    table.addCell("-");
                    table.addCell("-");
                    table.addCell("-");
                    table.addCell(p.getFechaIngreso()==null?"":p.getFechaIngreso().toString());
                } else {
                    for (VaccineDTO v : vacs) {
                        table.addCell(String.valueOf(p.getId()));
                        table.addCell(nullSafe(p.getNombre()));
                        table.addCell(nullSafe(v.getNombre()));
                        table.addCell(v.getFechaAplicada()==null?"":v.getFechaAplicada().toString());
                        table.addCell(v.getProximaFecha()==null?"":v.getProximaFecha().toString());
                        table.addCell(nullSafe(v.getVeterinario()));
                        table.addCell(shorten(nullSafe(v.getObservaciones()), 35));
                        table.addCell(p.getFechaIngreso()==null?"":p.getFechaIngreso().toString());
                    }
                }
            }
            doc.add(table);
            doc.close();
        } catch (DocumentException e) {
            throw new IOException(e);
        }

        byte[] bytes = baos.toByteArray();
        resp.setContentType("application/pdf");
        resp.setHeader("Content-Disposition", disposition + "; filename=vacunas.pdf");
        resp.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
        resp.setHeader("Pragma", "no-cache");
        resp.setContentLength(bytes.length);
        try (OutputStream os = resp.getOutputStream()) {
            os.write(bytes);
            os.flush();
        }
    }

    private String nullSafe(String s){ return s==null?"":s; }
    private String shorten(String s,int max){ return s.length()>max? s.substring(0,max-3)+"...":s; }
}
