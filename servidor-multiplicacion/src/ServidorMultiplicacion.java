import java.io.*;
import java.net.*;

public class ServidorMultiplicacion {

    private static final int PUERTO = 6003;

    public static void main(String[] args) throws IOException {
        ServerSocket serverSocket = new ServerSocket(PUERTO);
        System.out.println("[ServidorMultiplicacion] Escuchando en puerto " + PUERTO + "...");

        while (true) {
            Socket clientSocket = serverSocket.accept();
            new Thread(() -> manejarConexion(clientSocket)).start();
        }
    }

    private static void manejarConexion(Socket socket) {
        try (
            BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            PrintWriter out = new PrintWriter(socket.getOutputStream(), true)
        ) {
            String mensaje = in.readLine();
            System.out.println("[ServidorMultiplicacion] Recibido: " + mensaje);

            String[] partes = mensaje.split("\\|");
            double a = Double.parseDouble(partes[1]);
            double b = Double.parseDouble(partes[2]);
            double resultado = a * b;

            String respuesta = "RESULTADO|" + resultado;
            System.out.println("[ServidorMultiplicacion] Enviando: " + respuesta);
            out.println(respuesta);

        } catch (Exception e) {
            System.err.println("[ServidorMultiplicacion] Error: " + e.getMessage());
        } finally {
            try { socket.close(); } catch (IOException ignored) {}
        }
    }
}
