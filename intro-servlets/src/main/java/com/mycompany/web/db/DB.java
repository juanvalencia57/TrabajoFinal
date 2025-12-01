package com.mycompany.web.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class DB {
    private static final String URL = "jdbc:mysql://127.0.0.1:3306/veterinaria2?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
    private static final String USER = "root";
    private static final String PASS = "Ju@n0707E0";

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            // Ensure database exists
            try (Connection c0 = DriverManager.getConnection("jdbc:mysql://127.0.0.1:3306/?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true", USER, PASS);
                 Statement st0 = c0.createStatement()) {
                st0.executeUpdate("CREATE DATABASE IF NOT EXISTS veterinaria2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            }
            try (Connection c = get(); Statement st = c.createStatement()) {
                st.executeUpdate("CREATE TABLE IF NOT EXISTS PETS (" +
                        "ID BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, " +
                        "NOMBRE VARCHAR(120) NOT NULL, " +
                        "RAZA VARCHAR(120), " +
                        "EDAD INT, " +
                        "TIPO VARCHAR(60), " +
                        "PESO DOUBLE, " +
                        "FECHA_INGRESO DATE, " +
                        "ORIGEN VARCHAR(60), " +
                        "GENERO VARCHAR(20), " +
                        "PRECIO DOUBLE, " +
                        "INFO_SALUD TEXT, " +
                        "CARNET_VACUNACION VARCHAR(200)" +
                        ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
                safeCreateIndex(st, "IDX_PETS_NOMBRE", "PETS", "NOMBRE");
                safeCreateIndex(st, "IDX_PETS_TIPO", "PETS", "TIPO");
                safeCreateIndex(st, "IDX_PETS_ORIGEN", "PETS", "ORIGEN");
                safeCreateIndex(st, "IDX_PETS_GENERO", "PETS", "GENERO");

                // Vaccines table linked to PETS
                st.executeUpdate("CREATE TABLE IF NOT EXISTS VACCINES (" +
                    "ID BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, " +
                    "PET_ID BIGINT NOT NULL, " +
                    "NOMBRE VARCHAR(120) NOT NULL, " +
                    "FECHA_APLICADA DATE, " +
                    "PROXIMA_FECHA DATE, " +
                    "VETERINARIO VARCHAR(120), " +
                    "OBSERVACIONES TEXT, " +
                    "CONSTRAINT FK_VACCINES_PET FOREIGN KEY (PET_ID) REFERENCES PETS(ID) ON DELETE CASCADE" +
                    ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
                safeCreateIndex(st, "IDX_VACCINES_PET", "VACCINES", "PET_ID");
            }
        } catch (Exception e) {
            throw new RuntimeException("Error inicializando base de datos", e);
        }
    }

    public static Connection get() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASS);
    }

    private static void safeCreateIndex(Statement st, String indexName, String table, String column) {
        try {
            st.executeUpdate("CREATE INDEX " + indexName + " ON " + table + " (" + column + ")");
        } catch (Exception ignored) { /* index may already exist */ }
    }
}
