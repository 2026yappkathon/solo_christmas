package app.common

import org.springframework.context.annotation.Configuration
import org.springframework.http.CacheControl
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer
import java.util.concurrent.TimeUnit

// Vite 가 만든 /assets/* 는 파일 이름에 내용 해시가 붙어 바뀌면 이름도 바뀐다. 그래서 브라우저가 오래 들고 있어도 된다.
// 무료 서버(CPU 0.1개)에 사람이 몰릴 때 같은 JS·CSS·지도 파일을 다시 내주지 않게 한다. index.html 은 캐시하지 않는다(배포가 바로 보이게).
private const val ASSET_CACHE_DAYS = 365L

@Configuration
class StaticCacheConfig : WebMvcConfigurer {
    override fun addResourceHandlers(registry: ResourceHandlerRegistry) {
        registry.addResourceHandler("/assets/**")
            .addResourceLocations("file:../client/dist/assets/", "classpath:/static/assets/")
            .setCacheControl(CacheControl.maxAge(ASSET_CACHE_DAYS, TimeUnit.DAYS).cachePublic().immutable())
    }
}
