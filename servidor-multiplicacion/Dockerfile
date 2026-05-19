FROM eclipse-temurin:17 AS build
WORKDIR /app
COPY src/ServidorMultiplicacion.java .
RUN javac ServidorMultiplicacion.java

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/ServidorMultiplicacion.class .
EXPOSE 6003
CMD ["java", "ServidorMultiplicacion"]
