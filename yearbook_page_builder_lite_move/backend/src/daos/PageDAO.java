package daos;

import models.Page;
import models.PageElement;
import utils.DB;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PageDAO {

    // save: Page + All Elements
    public int createPageWithElements(Page page) throws SQLException {
        Connection conn = null;
        PreparedStatement psPage = null;
        PreparedStatement psEl = null;
        ResultSet rs = null;

        try {
            conn = DB.getConnection();
            conn.setAutoCommit(false); // Start Transaction

            // step 1: Insert Page
            String sqlPage = "INSERT INTO pages (title) VALUES (?)";
            psPage = conn.prepareStatement(sqlPage, Statement.RETURN_GENERATED_KEYS);
            psPage.setString(1, page.getTitle());
            psPage.executeUpdate();

            rs = psPage.getGeneratedKeys();
            int pageId = -1;
            if (rs.next()) {
                pageId = rs.getInt(1);
            } else {
                throw new SQLException("Creating page failed, no ID obtained.");
            }

            // step 2: Batch insert elements
            String sqlEl = "INSERT INTO page_elements (page_id, type, x, y, width, height, content) VALUES (?, ?, ?, ?, ?, ?, ?)";
            psEl = conn.prepareStatement(sqlEl);

            for (PageElement el : page.getElements()) {
                psEl.setInt(1, pageId);
                psEl.setString(2, el.getType());
                psEl.setInt(3, el.getX());
                psEl.setInt(4, el.getY());
                psEl.setInt(5, el.getWidth());
                psEl.setInt(6, el.getHeight());
                psEl.setString(7, el.getContent());
                psEl.addBatch();
            }

            psEl.executeBatch();
            conn.commit(); // Commit Transaction
            return pageId;

        } catch (SQLException e) {
            if (conn != null) {
                try { conn.rollback(); } catch (SQLException ex) { ex.printStackTrace(); }
            }
            throw e;
        } finally {
            DB.close(rs);
            DB.close(psPage);
            DB.close(psEl);
            DB.close(conn);
        }
    }

    // Get all pages (Summary view)
    public List<Page> findAll() throws SQLException {
        List<Page> pages = new ArrayList<>();
        String sql = "SELECT id, title FROM pages ORDER BY id DESC";
        
        try (Connection conn = DB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            
            while (rs.next()) {
                Page p = new Page();
                p.setId(rs.getInt("id"));
                p.setTitle(rs.getString("title"));
                pages.add(p);
            }
        }
        return pages;
    }

    // Get single page with details
    public Page findById(int id) throws SQLException {
        Page page = null;
        String sqlPage = "SELECT id, title, created_at FROM pages WHERE id = ?";
        
        try (Connection conn = DB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sqlPage)) {
            
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    page = new Page(
                        rs.getInt("id"),
                        rs.getString("title"),
                        rs.getTimestamp("created_at").toString()
                    );
                }
            }
        }
        return page;
    }

    // Get elements for a specific page
    public List<PageElement> findElementsByPageId(int pageId) throws SQLException {
        List<PageElement> elements = new ArrayList<>();
        String sql = "SELECT type, x, y, width, height, content FROM page_elements WHERE page_id = ?";
        
        try (Connection conn = DB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setInt(1, pageId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    PageElement el = new PageElement(
                        rs.getString("type"),
                        rs.getInt("x"),
                        rs.getInt("y"),
                        rs.getInt("width"),
                        rs.getInt("height"),
                        rs.getString("content")
                    );
                    elements.add(el);
                }
            }
        }
        return elements;
    }
}