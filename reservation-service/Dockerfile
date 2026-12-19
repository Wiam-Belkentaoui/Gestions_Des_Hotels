FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY discovery-service/pom.xml discovery-service/pom.xml
COPY api-gateway/pom.xml api-gateway/pom.xml
COPY client-service/pom.xml client-service/pom.xml
COPY hotel-service/pom.xml hotel-service/pom.xml
COPY reservation-service/pom.xml reservation-service/pom.xml
COPY reservation-service/src reservation-service/src
RUN mvn -pl reservation-service -am package -DskipTests -B

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/reservation-service/target/*.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "app.jar"]
