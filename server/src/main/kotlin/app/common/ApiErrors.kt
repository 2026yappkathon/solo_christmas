package app.common

import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.beans.TypeMismatchException
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.HttpRequestMethodNotSupportedException
import org.springframework.web.bind.ServletRequestBindingException
import org.springframework.web.bind.MissingServletRequestParameterException
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException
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

    // 요청 모양이 틀린 것(본문 없음·깨진 JSON·숫자 자리에 글자·필수 파라미터 없음)은 서버 오류가 아니라 400.
    // 프레임워크 메시지에는 내부 클래스 이름이 섞여 있어 그대로 내보내지 않는다.
    @ExceptionHandler(
        HttpMessageNotReadableException::class,
        TypeMismatchException::class,
        MethodArgumentTypeMismatchException::class,
        MissingServletRequestParameterException::class,
        ServletRequestBindingException::class,
    )
    fun malformed(e: Exception) =
        ResponseEntity.badRequest().body(ApiError("요청 형식이 올바르지 않습니다"))

    @ExceptionHandler(HttpRequestMethodNotSupportedException::class)
    fun methodNotAllowed(e: HttpRequestMethodNotSupportedException) =
        ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).body(ApiError("지원하지 않는 요청 방식: ${e.method}"))

    // 예상 못 한 예외: 로그에는 전부 남기고, 응답에는 내부 메시지를 내보내지 않는다.
    @ExceptionHandler(Exception::class)
    fun unexpected(e: Exception): ResponseEntity<ApiError> {
        log.error("처리 못 한 예외", e)
        return ResponseEntity.internalServerError().body(ApiError("서버 오류가 났어요. 잠시 뒤 다시 시도해 주세요"))
    }
}
