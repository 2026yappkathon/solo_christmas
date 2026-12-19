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
# 무료 플랜(메모리 512MB·CPU 0.1개)에 맞춘다. 힙은 60% — 75% 였을 때 150명 부하에서 컨테이너가 507MB 까지 차 강제 종료 직전이었다.
# SerialGC·C1 컴파일만 쓰면 CPU 0.1개에서 GC·JIT 가 요청 처리와 덜 다툰다. 스레드 스택도 줄인다.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k"
ENV PORT=8080
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
