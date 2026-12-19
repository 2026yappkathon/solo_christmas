# 배포 이미지: 화면(client/dist)과 Spring jar 를 한 컨테이너에 담는다. 서버가 화면까지 내준다.
# 로컬 실행과 같은 폴더 배치(/app/server 에서 ../client/dist)를 써서 application.yml 을 그대로 쓴다.

# 1) 화면 빌드
FROM node:22-slim AS client
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY vite.config.js ./
COPY client ./client
RUN npx vite build

# 2) 서버 빌드
FROM eclipse-temurin:21-jdk AS server
WORKDIR /app/server
COPY server/gradlew ./
COPY server/gradle ./gradle
COPY server/build.gradle.kts server/settings.gradle.kts ./
COPY server/src ./src
RUN ./gradlew bootJar --no-daemon --console=plain -q

# 3) 실행
FROM eclipse-temurin:21-jre
WORKDIR /app/server
COPY --from=server /app/server/build/libs/app.jar ./app.jar
COPY --from=client /app/client/dist /app/client/dist
# 무료 플랜 메모리(512MB)에 맞춰 힙을 컨테이너 메모리 비율로 잡는다
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
ENV PORT=8080
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
