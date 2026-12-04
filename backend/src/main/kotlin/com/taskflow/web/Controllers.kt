package com.taskflow.web

import com.taskflow.domain.TaskPriority
import com.taskflow.domain.TaskStatus
import com.taskflow.dto.CreateTaskRequest
import com.taskflow.dto.LoginRequest
import com.taskflow.dto.ProjectRequest
import com.taskflow.dto.RegisterRequest
import com.taskflow.dto.StatusRequest
import com.taskflow.dto.UpdateTaskRequest
import com.taskflow.query.SortDirection
import com.taskflow.query.TaskFilter
import com.taskflow.query.TaskSort
import com.taskflow.service.AuthService
import com.taskflow.service.ProjectService
import com.taskflow.service.TaskService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api")
class AuthController(private val auth: AuthService) {
    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    fun register(@Valid @RequestBody request: RegisterRequest) = auth.register(request)

    @PostMapping("/auth/login")
    fun login(@Valid @RequestBody request: LoginRequest) = auth.login(request)

    @GetMapping("/users")
    fun users() = auth.listUsers()
}

@RestController
@RequestMapping("/api/projects")
class ProjectController(private val projects: ProjectService, private val tasks: TaskService) {
    @GetMapping
    fun list(@AuthenticationPrincipal userId: Long) = projects.list(userId)

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@AuthenticationPrincipal userId: Long, @Valid @RequestBody request: ProjectRequest) =
        projects.create(userId, request)

    @GetMapping("/{id}/summary")
    fun summary(@AuthenticationPrincipal userId: Long, @PathVariable id: Long) = projects.summary(userId, id)

    @GetMapping("/{id}/tasks")
    fun tasks(
        @AuthenticationPrincipal userId: Long,
        @PathVariable id: Long,
        @RequestParam(required = false) status: TaskStatus?,
        @RequestParam(required = false) priority: TaskPriority?,
        @RequestParam(required = false) assignee: Long?,
        @RequestParam(defaultValue = "createdAt") sort: String,
        @RequestParam(defaultValue = "ASC") direction: SortDirection,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int,
    ) = tasks.list(userId, id, TaskFilter(status, priority, assignee), TaskSort.from(sort), direction, page, size)

    @PostMapping("/{id}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    fun createTask(
        @AuthenticationPrincipal userId: Long,
        @PathVariable id: Long,
        @Valid @RequestBody request: CreateTaskRequest,
    ) = tasks.create(userId, id, request)
}

@RestController
@RequestMapping("/api/tasks/{id}")
class TaskController(private val tasks: TaskService) {
    @PutMapping
    fun update(
        @AuthenticationPrincipal userId: Long,
        @PathVariable id: Long,
        @Valid @RequestBody request: UpdateTaskRequest,
    ) = tasks.update(userId, id, request)

    @PatchMapping("/status")
    fun status(
        @AuthenticationPrincipal userId: Long,
        @PathVariable id: Long,
        @Valid @RequestBody request: StatusRequest,
    ) = tasks.changeStatus(userId, id, requireNotNull(request.status))

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@AuthenticationPrincipal userId: Long, @PathVariable id: Long) = tasks.delete(userId, id)
}
