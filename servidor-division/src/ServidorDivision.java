import java.io.*;
import java.net.*;

public class ServidorDivision {

    private static final int PUERTO = 6004;

    public static void main(String[] args) throws IOException {
        ServerSocket serverSocket = new ServerSocket(PUERTO);
        System.out.println("[ServidorDivision] Escuchando en puerto " + PUERTO + "...");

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
            System.out.println("[ServidorDivision] Recibido: " + mensaje);

            String[] partes = mensaje.split("\\|");
            double a = Double.parseDouble(partes[1]);
            double b = Double.parseDouble(partes[2]);

            String respuesta;
            if (b == 0) {
                respuesta = "ERROR|División por cero";
                System.out.println("[ServidorDivision] Error: división por cero");
            } else {
                double resultado = a / b;
                respuesta = "RESULTADO|" + resultado;
                System.out.println("[ServidorDivision] Enviando: " + respuesta);
            }

            out.println(respuesta);

        } catch (Exception e) {
            System.err.println("[ServidorDivision] Error: " + e.getMessage());
        } finally {
            try { socket.close(); } catch (IOException ignored) {}
        }
    }
}
