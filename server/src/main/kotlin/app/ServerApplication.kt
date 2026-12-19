package app

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

// 기능은 app/features/<이름>/ 폴더에 둔다. @RestController 는 컴포넌트 스캔으로 자동 등록되므로 이 파일은 고칠 일이 없다 (충돌 방지).
@SpringBootApplication
class ServerApplication

fun main(args: Array<String>) {
    runApplication<ServerApplication>(*args)
}
