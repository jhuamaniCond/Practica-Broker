FROM eclipse-temurin:17 AS build
WORKDIR /app
COPY src/ServidorDivision.java .
RUN javac ServidorDivision.java

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/ServidorDivision.class .
EXPOSE 6004
CMD ["java", "ServidorDivision"]
