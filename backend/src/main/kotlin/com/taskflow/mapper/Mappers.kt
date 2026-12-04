package com.taskflow.mapper

import com.taskflow.domain.Project
import com.taskflow.domain.Task
import com.taskflow.domain.User
import com.taskflow.dto.ProjectResponse
import com.taskflow.dto.TaskResponse
import com.taskflow.dto.UserResponse
import org.springframework.stereotype.Component
import java.time.Clock
import java.time.LocalDate

/** Mapper (factory) functions: the only place entities become DTOs. */
fun User.toResponse() = UserResponse(id, name, email)

fun Project.toResponse() = ProjectResponse(id, name, description, createdAt)

@Component
class TaskResponseFactory(private val clock: Clock) {
    fun create(task: Task) = TaskResponse(
        id = task.id,
        projectId = task.project.id,
        title = task.title,
        description = task.description,
        status = task.status,
        priority = task.priority,
        dueDate = task.dueDate,
        overdue = task.isOverdue(LocalDate.now(clock)),
        assignee = task.assignee?.toResponse(),
        createdAt = task.createdAt,
        updatedAt = task.updatedAt,
    )
}
