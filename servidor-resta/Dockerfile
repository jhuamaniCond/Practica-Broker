FROM eclipse-temurin:17 AS build
WORKDIR /app
COPY src/ServidorResta.java .
RUN javac ServidorResta.java

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/ServidorResta.class .
EXPOSE 6002
CMD ["java", "ServidorResta"]
