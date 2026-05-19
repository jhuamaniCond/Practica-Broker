# 🔀 Calculadora Distribuida — Patrón Broker

**Práctica Calificada · Sistemas Distribuidos 2026 · Grupo 5**

---

## 📌 ¿Qué es el Patrón Broker?

El **patrón Broker** es un patrón de diseño arquitectónico para sistemas distribuidos. Introduce un componente intermediario (el *broker*) que **desacopla** a los clientes de los servidores: el cliente nunca sabe a qué servidor se conecta, solo habla con el broker, y este decide a quién reenviar la solicitud.

```
Cliente  ──solicitud──►  Broker  ──enruta──►  Servidor adecuado
Cliente  ◄──respuesta──  Broker  ◄──resultado──  Servidor adecuado
```

---

## 🏗️ Arquitectura del Proyecto

El sistema está compuesto por **6 contenedores Docker** que se comunican a través de una red interna:

```
┌─────────────────────────────────────────────────────────────────┐
│                        Red: broker-net                          │
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌────────────────┐  │
│  │  Cliente Web │     │    Broker    │     │ Servidor Suma  │  │
│  │  Node.js     │◄───►│    Java      │◄───►│ Java  :6001    │  │
│  │  :3000 (HTTP)│     │    :5000(TCP)│     └────────────────┘  │
│  └──────────────┘     │              │     ┌────────────────┐  │
│                        │              │◄───►│ Servidor Resta │  │
│                        │              │     │ Java  :6002    │  │
│                        │              │     └────────────────┘  │
│                        │              │     ┌────────────────┐  │
│                        │              │◄───►│ Srv. Multiplic.│  │
│                        │              │     │ Java  :6003    │  │
│                        │              │     └────────────────┘  │
│                        │              │     ┌────────────────┐  │
│                        │              │◄───►│ Servidor Div.  │  │
│                        │              │     │ Java  :6004    │  │
│                        └──────────────┘     └────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes

| Contenedor | Tecnología | Puerto | Rol |
|---|---|---|---|
| `cliente-web` | Node.js + Express | `3000` (HTTP) | Interfaz gráfica web |
| `broker` | Java (Sockets TCP) | `5000` (TCP) | Intermediario / enrutador |
| `servidor-suma` | Java (Sockets TCP) | `6001` (TCP) | Calcula `a + b` |
| `servidor-resta` | Java (Sockets TCP) | `6002` (TCP) | Calcula `a - b` |
| `servidor-multiplicacion` | Java (Sockets TCP) | `6003` (TCP) | Calcula `a × b` |
| `servidor-division` | Java (Sockets TCP) | `6004` (TCP) | Calcula `a ÷ b` |

---

## 📁 Estructura de Archivos

```
Practica BROKER/
├── docker-compose.yml              ← Orquestación de los 6 contenedores
├── README.md
│
├── broker/
│   ├── Dockerfile                  ← Multi-stage build (Java 17)
│   └── src/
│       └── Broker.java             ← Lógica de enrutamiento + multihilo
│
├── servidor-suma/
│   ├── Dockerfile
│   └── src/ServidorSuma.java       ← Operación: a + b
│
├── servidor-resta/
│   ├── Dockerfile
│   └── src/ServidorResta.java      ← Operación: a - b
│
├── servidor-multiplicacion/
│   ├── Dockerfile
│   └── src/ServidorMultiplicacion.java  ← Operación: a × b
│
├── servidor-division/
│   ├── Dockerfile
│   └── src/ServidorDivision.java   ← Operación: a ÷ b (valida div/0)
│
└── cliente/
    ├── Dockerfile                  ← Node.js 18 Alpine
    ├── package.json
    ├── server.js                   ← Backend Express + cliente TCP
    └── public/
        ├── index.html              ← Interfaz gráfica
        ├── styles.css              ← Estilos (dark mode, glassmorphism)
        └── app.js                  ← Animaciones y lógica del frontend
```

---

## 🔄 Flujo de una Operación

Cuando el usuario solicita, por ejemplo, `10 ÷ 2`:

```
1. Navegador  ──POST /api/calcular──►  Cliente Web (Node.js :3000)
              {"operacion":"DIVISION","a":10,"b":2}

2. Cliente Web  ──TCP socket──►  Broker (Java :5000)
               "DIVISION|10|2"

3. Broker consulta tabla de enrutamiento:
   SUMA          → servidor-suma:6001
   RESTA         → servidor-resta:6002
   MULTIPLICACION→ servidor-multiplicacion:6003
   DIVISION      → servidor-division:6004   ← esta

4. Broker  ──TCP socket──►  Servidor División (:6004)
           "DIVISION|10|2"

5. Servidor División calcula 10 ÷ 2 = 5.0

6. Servidor División  ──TCP──►  Broker
                      "RESULTADO|5.0"

7. Broker  ──TCP──►  Cliente Web
           "RESULTADO|5.0"

8. Cliente Web  ──HTTP JSON──►  Navegador
               {"exito":true,"resultado":5.0}
```

### Caso de error (división por cero):
```
Servidor División  ──►  Broker  ──►  Cliente Web  ──►  Navegador
"ERROR|División por cero"
```

---

## 📡 Protocolo de Mensajes

La comunicación entre Java y Node.js se realiza por **sockets TCP** usando texto plano delimitado por `|`:

| Tipo | Formato | Ejemplo |
|---|---|---|
| Solicitud | `OPERACION\|a\|b` | `SUMA\|10\|5` |
| Respuesta exitosa | `RESULTADO\|valor` | `RESULTADO\|15.0` |
| Error | `ERROR\|mensaje` | `ERROR\|División por cero` |

---

## 🐳 Cómo Ejecutar el Proyecto

### Requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo

### 1. Clonar o abrir la carpeta del proyecto

```bash
cd "Practica BROKER"
```

### 2. Construir y levantar todos los contenedores

```bash
docker-compose up --build
```

La primera vez descarga las imágenes base (puede tardar unos minutos).

### 3. Abrir la interfaz web

Abrir en el navegador:

```
http://localhost:3000
```

### 4. Detener el proyecto

```bash
docker-compose down
```

---

## 🖥️ Uso de la Interfaz Web

1. **Ingresa dos números** en los campos "Operando A" y "Operando B".
2. **Selecciona una operación** (➕ Suma / ➖ Resta / ✖️ Multiplicación / ➗ División).
3. Observa la **animación del diagrama** en tiempo real:
   - La flecha **Cliente → Broker** se ilumina en violeta (con la solicitud).
   - El **Broker** parpadea mientras decide el enrutamiento.
   - La flecha correspondiente al **servidor elegido** se ilumina.
   - En el regreso, las flechas se invierten en **verde** (éxito) o **rojo** (error).
   - El **nodo Cliente** parpadea al recibir la respuesta.
4. El **resultado** aparece en el panel central.
5. Todas las operaciones quedan en el **historial** de la parte inferior.

---

## ⚙️ Detalles Técnicos

### Tabla de Enrutamiento del Broker (`Broker.java`)

```java
rutaServidor.put("SUMA",           new String[]{"servidor-suma",           "6001"});
rutaServidor.put("RESTA",          new String[]{"servidor-resta",          "6002"});
rutaServidor.put("MULTIPLICACION", new String[]{"servidor-multiplicacion", "6003"});
rutaServidor.put("DIVISION",       new String[]{"servidor-division",       "6004"});
```

### Concurrencia
- El **Broker** y cada **servidor Java** usan hilos (`Thread`) para atender múltiples conexiones simultáneas.
- El **cliente Node.js** usa sockets TCP asíncronos nativos del módulo `net`.

### Red Docker
- Todos los contenedores comparten la red `broker-net` (bridge).
- Se comunican por **nombre de servicio** (DNS automático de Docker Compose), no por IP.

### Multi-stage Build (Java)
Los Dockerfiles de Java usan dos etapas:
1. `eclipse-temurin:17` — compila el `.java` → `.class`
2. `eclipse-temurin:17-jre` — imagen más ligera, solo ejecuta el `.class`

---

## 🧪 Casos de Prueba

| Operación | A | B | Resultado esperado |
|---|---|---|---|
| Suma | 10 | 5 | 15.0 |
| Resta | 10 | 5 | 5.0 |
| Multiplicación | 10 | 5 | 50.0 |
| División | 10 | 5 | 2.0 |
| División | 10 | 0 | ⚠️ Error: División por cero |
| Suma | -3 | 7 | 4.0 |
| Multiplicación | 0 | 999 | 0.0 |

---

## 📚 Conceptos Demostrados

- ✅ **Patrón Broker**: cliente desacoplado de los servidores mediante un intermediario.
- ✅ **Sistemas Distribuidos**: 6 procesos independientes en contenedores separados.
- ✅ **Sockets TCP**: comunicación de bajo nivel entre Java y Node.js.
- ✅ **Multihilo (Java)**: cada conexión se atiende en un hilo propio.
- ✅ **Contenedores Docker**: empaquetado, aislamiento y orquestación con Compose.
- ✅ **Transparencia de ubicación**: el cliente no sabe la IP de los servidores.
- ✅ **Manejo de errores**: división por cero, servidor no disponible, operación inválida.

---

*Práctica Calificada — Patrón de Diseño Distribuido: Broker — Grupo 5*
