package app.common

import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.server.ResponseStatusException
import org.springframework.web.servlet.resource.NoResourceFoundException

// 실패 응답은 모두 { "error": "사람이 읽는 메시지" } (docs/contract.md 공통 규칙).
// 에러를 삼키지 않는다: 예상 못 한 예외는 로그를 남기고 500 으로 올린다.
data class ApiError(val error: String)

@RestControllerAdvice
class ApiErrors {
    private val log = LoggerFactory.getLogger(javaClass)

    @ExceptionHandler(NoResourceFoundException::class)
    fun notFound(e: NoResourceFoundException) =
        ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiError("없는 API: /${e.resourcePath}"))

    @ExceptionHandler(ResponseStatusException::class)
    fun status(e: ResponseStatusException) =
        ResponseEntity.status(e.statusCode).body(ApiError(e.reason ?: e.statusCode.toString()))

    @ExceptionHandler(IllegalArgumentException::class)
    fun badRequest(e: IllegalArgumentException) =
        ResponseEntity.badRequest().body(ApiError(e.message ?: "잘못된 요청"))

    @ExceptionHandler(Exception::class)
    fun unexpected(e: Exception): ResponseEntity<ApiError> {
        log.error("처리 못 한 예외", e)
        return ResponseEntity.internalServerError().body(ApiError(e.message ?: "서버 오류"))
    }
}
