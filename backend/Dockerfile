FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN apt-get update && apt-get install -y maven && \
    mvn clean package -DskipTests && \
    apt-get remove -y maven && \
    apt-get autoremove -y

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "target/ecommerce-backend-1.0.0.jar"]