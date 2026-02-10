package utils;
import java.io.FileInputStream;
import java.io.IOException;
import java.sql.*;
import java.util.Properties;

public class DB {
    private static final String CONFIG_FILE = "../db.env";
    private static String URL;
    private static String USER;
    private static String PASS;

    static {
        Properties props = new Properties();
        try {
            // Load db.env
            props.load(new FileInputStream(CONFIG_FILE));

            String dbHost = props.getProperty("DB_HOST");
            String dbPort = props.getProperty("DB_PORT");
            String dbName = "yearbook_db"; 

            URL = "jdbc:mysql://" + dbHost + ":" + dbPort + "/" + dbName + "?useSSL=false&serverTimezone=UTC";
            
            USER = props.getProperty("DB_USER");
            PASS = props.getProperty("DB_PASSWORD");

            // Load Driver
            Class.forName("com.mysql.cj.jdbc.Driver");
            
        } catch (IOException e) {
            System.err.println("Error: Could not find or read " + CONFIG_FILE);
            throw new ExceptionInInitializerError(e);
        } catch (ClassNotFoundException e) {
            System.err.println("Error: MySQL JDBC Driver not found.");
            throw new ExceptionInInitializerError(e);
        }
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASS);
    }

    public static void close(AutoCloseable ac) {
        if (ac == null) return;
        try { ac.close(); } catch (Exception ignored) {}
    }
}