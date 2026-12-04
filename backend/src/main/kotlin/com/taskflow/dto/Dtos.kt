package com.taskflow.dto

import com.taskflow.domain.TaskPriority
import com.taskflow.domain.TaskStatus
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.FutureOrPresent
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.Instant
import java.time.LocalDate

data class RegisterRequest(
    @field:NotBlank(message = "Name is required") @field:Size(max = 100) val name: String = "",
    @field:NotBlank(message = "Email is required") @field:Email(message = "Email is invalid")
    @field:Size(max = 200) val email: String = "",
    @field:Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") val password: String = "",
)

data class LoginRequest(
    @field:NotBlank(message = "Email is required") val email: String = "",
    @field:NotBlank(message = "Password is required") val password: String = "",
)

data class ProjectRequest(
    @field:NotBlank(message = "Name is required") @field:Size(max = 120) val name: String = "",
    @field:Size(max = 2000) val description: String? = null,
)

data class CreateTaskRequest(
    @field:NotBlank(message = "Title is required")
    @field:Size(max = 120, message = "Title must be at most 120 characters")
    val title: String = "",
    @field:Size(max = 2000) val description: String? = null,
    val status: TaskStatus = TaskStatus.TODO,
    val priority: TaskPriority = TaskPriority.MEDIUM,
    @field:FutureOrPresent(message = "Due date cannot be in the past") val dueDate: LocalDate? = null,
    val assigneeId: Long? = null,
)

/** Full replacement. A past due date is allowed so that overdue tasks stay editable. */
data class UpdateTaskRequest(
    @field:NotBlank(message = "Title is required")
    @field:Size(max = 120, message = "Title must be at most 120 characters")
    val title: String = "",
    @field:Size(max = 2000) val description: String? = null,
    @field:NotNull(message = "Status is required") val status: TaskStatus? = null,
    @field:NotNull(message = "Priority is required") val priority: TaskPriority? = null,
    val dueDate: LocalDate? = null,
    val assigneeId: Long? = null,
)

data class StatusRequest(@field:NotNull(message = "Status is required") val status: TaskStatus? = null)

data class UserResponse(val id: Long, val name: String, val email: String)
data class AuthResponse(val token: String, val user: UserResponse)
data class ProjectResponse(val id: Long, val name: String, val description: String?, val createdAt: Instant)

data class TaskResponse(
    val id: Long,
    val projectId: Long,
    val title: String,
    val description: String?,
    val status: TaskStatus,
    val priority: TaskPriority,
    val dueDate: LocalDate?,
    val overdue: Boolean,
    val assignee: UserResponse?,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class PageResponse<T>(
    val items: List<T>,
    val page: Int,
    val size: Int,
    val totalItems: Long,
    val totalPages: Int,
)

data class SummaryResponse(val counts: Map<TaskStatus, Long>, val overdue: Long)
