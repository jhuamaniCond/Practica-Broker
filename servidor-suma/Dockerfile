FROM eclipse-temurin:17 AS build
WORKDIR /app
COPY src/ServidorSuma.java .
RUN javac ServidorSuma.java

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/ServidorSuma.class .
EXPOSE 6001
CMD ["java", "ServidorSuma"]
