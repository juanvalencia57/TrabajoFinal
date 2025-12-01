package com.mycompany.web.servlets;

import com.mycompany.web.dao.VaccineDAO;
import com.mycompany.web.dto.VaccineDTO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.List;

@WebServlet(name = "VaccinationServlet", urlPatterns = {"/vaccines"})
public class VaccinationServlet extends HttpServlet {
    private final VaccineDAO dao = new VaccineDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        if ("edit".equals(action)) {
            String id = req.getParameter("id");
            VaccineDTO v = dao.find(Long.valueOf(id));
            if ("json".equals(req.getParameter("format"))) {
                if (v==null){ resp.sendError(404); return; }
                resp.setContentType("application/json; charset=UTF-8");
                String json = new StringBuilder("{")
                        .append("\"id\":").append(v.getId())
                        .append(",\"petId\":").append(v.getPetId())
                        .append(",\"name\":\"").append(esc(v.getNombre())).append('\"')
                        .append(",\"date\":\"").append(v.getFechaAplicada()==null?"":v.getFechaAplicada()).append('\"')
                        .append(",\"nextDate\":\"").append(v.getProximaFecha()==null?"":v.getProximaFecha()).append('\"')
                        .append(",\"vet\":\"").append(esc(v.getVeterinario())).append('\"')
                        .append(",\"notes\":\"").append(esc(v.getObservaciones())).append('\"')
                        .append('}').toString();
                resp.getWriter().write(json);
            } else {
                req.setAttribute("vaccine", v);
                req.getRequestDispatcher("vaccine-form.jsp").forward(req, resp);
            }
            return;
        }
        if ("delete".equals(action)) {
            String id = req.getParameter("id"); String petId = req.getParameter("petId");
            dao.delete(Long.valueOf(id));
            if ("json".equals(req.getParameter("format"))) { resp.setContentType("application/json"); resp.getWriter().write("{\"ok\":true}"); }
            else { resp.sendRedirect("vaccines?action=list&petId="+petId); }
            return;
        }
        // default list
        String petId = req.getParameter("petId");
        List<VaccineDTO> vaccines = dao.listByPet(Long.valueOf(petId));
        if ("json".equals(req.getParameter("format"))) {
            resp.setContentType("application/json; charset=UTF-8");
            StringBuilder sb = new StringBuilder("[");
            for (int i=0;i<vaccines.size();i++){
                VaccineDTO v = vaccines.get(i);
                if (i>0) sb.append(',');
                sb.append('{')
                  .append("\"id\":").append(v.getId()==null?"null":v.getId())
                  .append(",\"petId\":").append(v.getPetId()==null?"null":v.getPetId())
                  .append(",\"name\":\"").append(esc(v.getNombre())).append('\"')
                  .append(",\"date\":\"").append(v.getFechaAplicada()==null?"":v.getFechaAplicada()).append('\"')
                  .append(",\"nextDate\":\"").append(v.getProximaFecha()==null?"":v.getProximaFecha()).append('\"')
                  .append(",\"vet\":\"").append(esc(v.getVeterinario())).append('\"')
                  .append(",\"notes\":\"").append(esc(v.getObservaciones())).append('\"')
                  .append('}');
            }
            sb.append(']');
            resp.getWriter().write(sb.toString());
        } else {
            req.setAttribute("petId", petId);
            req.setAttribute("vaccines", vaccines);
            req.getRequestDispatcher("vaccine-list.jsp").forward(req, resp);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        try {
            VaccineDTO v = dao.fromRequest(req);
            if ("create".equals(action)) {
                dao.create(v);
            } else if ("update".equals(action)) {
                dao.update(v);
            } else {
                resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Unsupported action");
                return;
            }
            if ("json".equals(req.getParameter("format"))) {
                resp.setContentType("application/json; charset=UTF-8");
                if ("create".equals(action)) {
                    resp.getWriter().write("{\"ok\":true,\"id\":" + (v.getId()==null?"null":v.getId()) + "}");
                } else {
                    resp.getWriter().write("{\"ok\":true}");
                }
            } else {
                // Return to the pet registry SPA view instead of vaccine list
                String ctx = req.getContextPath();
                resp.sendRedirect(ctx + "/pet-registry/index.html#view=register");
            }
        } catch (Exception ex) {
            // Return JSON error details to help frontend diagnostics
            if ("json".equals(req.getParameter("format"))) {
                resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                resp.setContentType("application/json; charset=UTF-8");
                String msg = ex.getMessage()==null?"Server error":ex.getMessage().replace("\"","\\\"");
                resp.getWriter().write("{\"ok\":false,\"error\":\""+ msg +"\"}");
            } else {
                throw new IOException(ex);
            }
        }
    }

    private String esc(String s){ if (s==null) return ""; return s.replace("\\","\\\\").replace("\"","\\\""); }
}