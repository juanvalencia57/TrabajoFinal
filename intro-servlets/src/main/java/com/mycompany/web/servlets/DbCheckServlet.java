package com.mycompany.web.servlets;

import com.mycompany.web.db.DB;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

@WebServlet(name = "DbCheckServlet", urlPatterns = {"/db-check"})
public class DbCheckServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("text/plain; charset=UTF-8");
        String url = null;
        int count = -1;
        try (Connection c = DB.get(); Statement st = c.createStatement()) {
            url = c.getMetaData().getURL();
            try (ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM PETS")) {
                if (rs.next()) count = rs.getInt(1);
            }
        } catch (Exception e) {
            resp.getWriter().println("ERROR: " + e.getMessage());
            return;
        }
        resp.getWriter().println("JDBC URL: " + url);
        resp.getWriter().println("PETS count: " + count);
    }
}