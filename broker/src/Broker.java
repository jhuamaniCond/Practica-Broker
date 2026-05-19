import java.io.*;
import java.net.*;
import java.util.HashMap;
import java.util.Map;

public class Broker {

    private static final int PUERTO_BROKER = 5000;

    // Tabla de enrutamiento: operacion -> host:puerto
    private static final Map<String, String[]> rutaServidor = new HashMap<>();

    static {
        rutaServidor.put("SUMA",           new String[]{"servidor-suma",           "6001"});
        rutaServidor.put("RESTA",          new String[]{"servidor-resta",          "6002"});
        rutaServidor.put("MULTIPLICACION", new String[]{"servidor-multiplicacion", "6003"});
        rutaServidor.put("DIVISION",       new String[]{"servidor-division",       "6004"});
    }

    public static void main(String[] args) throws IOException {
        ServerSocket serverSocket = new ServerSocket(PUERTO_BROKER);
        System.out.println("[Broker] Iniciado. Escuchando en puerto " + PUERTO_BROKER + "...");
        System.out.println("[Broker] Tabla de enrutamiento:");
        rutaServidor.forEach((op, dest) ->
            System.out.println("  " + op + " → " + dest[0] + ":" + dest[1])
        );

        while (true) {
            Socket clientSocket = serverSocket.accept();
            System.out.println("[Broker] Nueva conexión desde: " + clientSocket.getInetAddress());
            new Thread(() -> manejarCliente(clientSocket)).start();
        }
    }

    private static void manejarCliente(Socket clientSocket) {
        try (
            BufferedReader inCliente = new BufferedReader(new InputStreamReader(clientSocket.getInputStream()));
            PrintWriter outCliente  = new PrintWriter(clientSocket.getOutputStream(), true)
        ) {
            String mensaje = inCliente.readLine();
            if (mensaje == null || mensaje.isBlank()) {
                outCliente.println("ERROR|Mensaje vacío");
                return;
            }

            System.out.println("[Broker] Mensaje recibido: " + mensaje);

            String[] partes = mensaje.split("\\|");
            String operacion = partes[0].toUpperCase();

            if (!rutaServidor.containsKey(operacion)) {
                String err = "ERROR|Operación desconocida: " + operacion;
                System.out.println("[Broker] " + err);
                outCliente.println(err);
                return;
            }

            String[] destino = rutaServidor.get(operacion);
            String host  = destino[0];
            int    puerto = Integer.parseInt(destino[1]);

            System.out.println("[Broker] Enrutando '" + operacion + "' → " + host + ":" + puerto);

            // Conectar al servidor de la operación correspondiente
            try (
                Socket servidorSocket = new Socket(host, puerto);
                BufferedReader inServidor = new BufferedReader(new InputStreamReader(servidorSocket.getInputStream()));
                PrintWriter    outServidor = new PrintWriter(servidorSocket.getOutputStream(), true)
            ) {
                outServidor.println(mensaje);
                String respuesta = inServidor.readLine();
                System.out.println("[Broker] Respuesta del servidor: " + respuesta);
                outCliente.println(respuesta);
            } catch (IOException e) {
                String err = "ERROR|Servidor no disponible: " + host;
                System.err.println("[Broker] " + err);
                outCliente.println(err);
            }

        } catch (Exception e) {
            System.err.println("[Broker] Error al manejar cliente: " + e.getMessage());
        } finally {
            try { clientSocket.close(); } catch (IOException ignored) {}
        }
    }
}
