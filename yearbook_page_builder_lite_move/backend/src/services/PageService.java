package services;

import daos.PageDAO;
import models.Page;
import models.PageElement;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class PageService {
    
    private final PageDAO pageDAO = new PageDAO();

    public int createPage(String jsonBody) throws Exception {
        
        String title = extractJsonString(jsonBody, "title");
        if (title == null || title.isEmpty()) {
            throw new IllegalArgumentException("Title is required");
        }

       
        int startArr = jsonBody.indexOf("[");
        int endArr = jsonBody.lastIndexOf("]");
        if (startArr == -1 || endArr == -1) {
            throw new IllegalArgumentException("Elements array is required");
        }

        String arrayContent = jsonBody.substring(startArr + 1, endArr);
        
        String[] rawElements = arrayContent.split("},");

        List<PageElement> elements = new ArrayList<>();
        
        for (String rawEl : rawElements) {
            
            String cleanEl = rawEl.replace("{", "").replace("}", "").replace("\"", "");
            Map<String, String> map = parseSimpleMap(cleanEl);
            
            
            if (!map.containsKey("x") || !map.containsKey("y")) continue; 

            PageElement el = new PageElement(
                map.get("type"),
                Integer.parseInt(map.get("x")),
                Integer.parseInt(map.get("y")),
                Integer.parseInt(map.get("width")),
                Integer.parseInt(map.get("height")),
                map.get("content")
            );
            elements.add(el);
        }

        
        Page page = new Page(title, elements);

        // Call DAO
        return pageDAO.createPageWithElements(page);
    }

    public List<Page> getAllPages() throws SQLException {
        return pageDAO.findAll();
    }

    public Page getPageDetails(int id) throws SQLException {
        
        Page page = pageDAO.findById(id);
        if (page == null) return null;

        
        List<PageElement> elements = pageDAO.findElementsByPageId(id);
        page.setElements(elements);
        
        return page;
    }

   

    private String extractJsonString(String json, String key) {
        int keyIdx = json.indexOf("\"" + key + "\"");
        if (keyIdx == -1) return null;
        int colonIdx = json.indexOf(":", keyIdx);
        int startQuote = json.indexOf("\"", colonIdx);
        int endQuote = json.indexOf("\"", startQuote + 1);
        if (startQuote == -1 || endQuote == -1) return null;
        return json.substring(startQuote + 1, endQuote);
    }

    private Map<String, String> parseSimpleMap(String s) {
        Map<String, String> map = new HashMap<>();
        String[] pairs = s.split(",");
        for (String p : pairs) {
            String[] kv = p.split(":", 2);
            if (kv.length >= 2) {
                map.put(kv[0].trim(), kv[1].trim());
            }
        }
        return map;
    }
}