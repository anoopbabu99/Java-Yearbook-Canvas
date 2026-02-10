package server;
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;

public class FrontendServer {

    public static void main(String[] args) throws IOException {
        int port = 3000;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        server.createContext("/", new FrontendHandler());

        server.setExecutor(null);
        server.start();
        System.out.println("Frontend Server running on http://localhost:" + port);
    }

    static class FrontendHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String requestPath = exchange.getRequestURI().getPath();
            
            File file = new File("." + requestPath);

            // If file doesn't exist, serve index.html
            if (!file.exists() || file.isDirectory()) {
                file = new File("./index.html");
            }

            
            String mimeType = "text/html";
            if (file.getName().endsWith(".css")) mimeType = "text/css";
            else if (file.getName().endsWith(".js")) mimeType = "application/javascript";
            else if (file.getName().endsWith(".png")) mimeType = "image/png";

        
            exchange.getResponseHeaders().set("Content-Type", mimeType);
            exchange.sendResponseHeaders(200, file.length());
            
            OutputStream os = exchange.getResponseBody();
            Files.copy(file.toPath(), os);
            os.close();
        }
    }
}
