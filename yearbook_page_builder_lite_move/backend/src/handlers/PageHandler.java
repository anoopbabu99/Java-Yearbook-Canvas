package handlers;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import models.Page;
import models.PageElement;
import services.PageService;
import utils.Utils;

import java.io.IOException;
import java.util.List;
import java.util.Map;

public class PageHandler implements HttpHandler {

    private final PageService pageService = new PageService();

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        try {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
                exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                handlePost(exchange);
            } else if (exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                handleGet(exchange);
            } else {
                Utils.sendJson(exchange, 405, "{\"error\":\"method not allowed\"}");
            }

        } catch (Exception e) {
            e.printStackTrace();
            Utils.sendJson(exchange, 500, "{\"error\":\"Internal Server Error\"}");
        }
    }

    private void handlePost(HttpExchange exchange) throws IOException { //POST /pages
        try {
            String body = Utils.readRequestBody(exchange);
            int pageId = pageService.createPage(body);
            
            Utils.sendJson(exchange, 201, "{\"id\":" + pageId + ",\"message\":\"Page created\"}");

        } catch (IllegalArgumentException e) {
            Utils.sendJson(exchange, 400, "{\"error\":\"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            e.printStackTrace();
            Utils.sendJson(exchange, 500, "{\"error\":\"Database error\"}");
        }
    }

    private void handleGet(HttpExchange exchange) throws IOException {
        try {
            String query = exchange.getRequestURI().getQuery();
            
            Map<String, String> q = Utils.parseQuery(query); 
            String idStr = q.get("id");

            if (idStr == null) { // GET /pages
                // List All Pages
                List<Page> pages = pageService.getAllPages();
                
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < pages.size(); i++) {
                    Page p = pages.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{\"id\":").append(p.getId())
                      .append(",\"title\":\"").append(p.getTitle()).append("\"}");
                }
                sb.append("]");
                Utils.sendJson(exchange, 200, sb.toString());
            } else { // GET /pages/{id}
                // Get Single Page Details
                int id = Integer.parseInt(idStr);
                Page page = pageService.getPageDetails(id);

                if (page == null) {
                    Utils.sendJson(exchange, 404, "{\"error\":\"Page not found\"}");
                    return;
                }

                // Build JSON
                StringBuilder sb = new StringBuilder();
                sb.append("{\"id\":").append(page.getId())
                  .append(",\"title\":\"").append(page.getTitle())
                  .append("\",\"created_at\":\"").append(page.getCreatedAt())
                  .append("\",\"elements\":[");

                List<PageElement> elements = page.getElements();
                if (elements != null) {
                    for (int i = 0; i < elements.size(); i++) {
                        PageElement el = elements.get(i);
                        if (i > 0) sb.append(",");
                        sb.append("{");
                        sb.append("\"type\":\"").append(el.getType()).append("\",");
                        sb.append("\"x\":").append(el.getX()).append(",");
                        sb.append("\"y\":").append(el.getY()).append(",");
                        sb.append("\"width\":").append(el.getWidth()).append(",");
                        sb.append("\"height\":").append(el.getHeight()).append(",");
                        sb.append("\"content\":\"").append(el.getContent()).append("\"");
                        sb.append("}");
                    }
                }
                sb.append("]}");
                Utils.sendJson(exchange, 200, sb.toString());
            }

        } catch (NumberFormatException e) {
            Utils.sendJson(exchange, 400, "{\"error\":\"Invalid ID format\"}");
        } catch (Exception e) {
            e.printStackTrace();
            Utils.sendJson(exchange, 500, "{\"error\":\"Database error\"}");
        }
    }
}