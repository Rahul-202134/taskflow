package com.taskflow.web

import com.taskflow.service.ConflictException
import com.taskflow.service.InvalidCredentialsException
import com.taskflow.service.InvalidFieldException
import com.taskflow.service.NotFoundException
import org.slf4j.LoggerFactory
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.ErrorResponse
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException

data class ApiError(val status: Int, val message: String, val fieldErrors: Map<String, String> = emptyMap())

@RestControllerAdvice
class GlobalExceptionHandler {
    private val log = LoggerFactory.getLogger(javaClass)

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun invalid(e: MethodArgumentNotValidException) = error(
        400,
        "Validation failed",
        e.bindingResult.fieldErrors.associate { it.field to (it.defaultMessage ?: "Invalid value") },
    )

    @ExceptionHandler(InvalidFieldException::class)
    fun invalidField(e: InvalidFieldException) = error(400, "Validation failed", mapOf(e.field to e.message!!))

    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun unreadable(e: HttpMessageNotReadableException) = error(400, "Malformed request body")

    @ExceptionHandler(MethodArgumentTypeMismatchException::class)
    fun mismatch(e: MethodArgumentTypeMismatchException) =
        error(400, "Validation failed", mapOf(e.name to "Invalid value"))

    @ExceptionHandler(IllegalArgumentException::class)
    fun illegal(e: IllegalArgumentException) = error(400, e.message ?: "Bad request")

    @ExceptionHandler(InvalidCredentialsException::class)
    fun credentials(e: InvalidCredentialsException) = error(401, e.message!!)

    @ExceptionHandler(NotFoundException::class)
    fun notFound(e: NotFoundException) = error(404, e.message!!)

    @ExceptionHandler(ConflictException::class)
    fun conflict(e: ConflictException) = error(409, e.message!!)

    @ExceptionHandler(DataIntegrityViolationException::class)
    fun integrity(e: DataIntegrityViolationException) = error(409, "The request conflicts with existing data")

    @ExceptionHandler(Exception::class)
    fun other(e: Exception): ResponseEntity<ApiError> {
        // Framework errors (405, 415, unknown route...) keep their own status.
        if (e is ErrorResponse) return error(e.statusCode.value(), e.body.detail ?: "Request failed")
        log.error("Unhandled error", e)
        return error(500, "Something went wrong")
    }

    private fun error(status: Int, message: String, fields: Map<String, String> = emptyMap()) =
        ResponseEntity.status(status).body(ApiError(status, message, fields))
}
