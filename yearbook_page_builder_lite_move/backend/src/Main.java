import com.sun.net.httpserver.HttpServer;
import handlers.PageHandler;
import java.net.InetSocketAddress;

public class Main {
    public static void main(String[] args) throws Exception {
        int port = 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        // Map the single endpoint to the PageHandler
        server.createContext("/pages", new PageHandler());

        server.setExecutor(null);
        server.start();
        System.out.println("Backend Server listening on http://localhost:" + port);
    }
}