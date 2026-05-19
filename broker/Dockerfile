# ── Stage 1: Compilar ──────────────────────────────────────────────────────────
FROM eclipse-temurin:17 AS build
WORKDIR /app
COPY src/Broker.java .
RUN javac Broker.java

# ── Stage 2: Ejecutar ──────────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/Broker.class .
EXPOSE 5000
CMD ["java", "Broker"]
