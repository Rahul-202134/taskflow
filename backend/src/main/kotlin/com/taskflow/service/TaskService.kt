package com.taskflow.service

import com.taskflow.domain.Task
import com.taskflow.domain.TaskStatus
import com.taskflow.domain.User
import com.taskflow.dto.CreateTaskRequest
import com.taskflow.dto.PageResponse
import com.taskflow.dto.TaskResponse
import com.taskflow.dto.UpdateTaskRequest
import com.taskflow.mapper.TaskResponseFactory
import com.taskflow.query.SortDirection
import com.taskflow.query.TaskFilter
import com.taskflow.query.TaskFilters
import com.taskflow.query.TaskSort
import com.taskflow.repository.TaskRepository
import com.taskflow.repository.UserRepository
import org.springframework.data.domain.PageRequest
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.Instant

@Service
@Transactional
class TaskService(
    private val tasks: TaskRepository,
    private val users: UserRepository,
    private val projectService: ProjectService,
    private val factory: TaskResponseFactory,
    private val clock: Clock,
) {
    @Transactional(readOnly = true)
    fun list(
        userId: Long,
        projectId: Long,
        filter: TaskFilter,
        sort: TaskSort,
        direction: SortDirection,
        page: Int,
        size: Int,
    ): PageResponse<TaskResponse> {
        projectService.requireOwned(userId, projectId)
        if (page < 0) throw InvalidFieldException("page", "page must be 0 or more")
        if (size !in 1..100) throw InvalidFieldException("size", "size must be between 1 and 100")
        val spec = sort.applyTo(TaskFilters.build(projectId, filter), direction)
        val result = tasks.findAll(spec, PageRequest.of(page, size))
        return PageResponse(result.content.map(factory::create), page, size, result.totalElements, result.totalPages)
    }

    fun create(userId: Long, projectId: Long, request: CreateTaskRequest): TaskResponse {
        val project = projectService.requireOwned(userId, projectId)
        val task = Task(
            title = request.title.trim(),
            description = request.description,
            status = request.status,
            priority = request.priority,
            dueDate = request.dueDate,
            assignee = findAssignee(request.assigneeId),
            project = project,
            createdAt = Instant.now(clock),
        )
        return factory.create(tasks.save(task))
    }

    fun update(userId: Long, taskId: Long, request: UpdateTaskRequest): TaskResponse {
        val task = requireOwned(userId, taskId)
        task.title = request.title.trim()
        task.description = request.description
        task.status = requireNotNull(request.status)
        task.priority = requireNotNull(request.priority)
        task.dueDate = request.dueDate
        task.assignee = findAssignee(request.assigneeId)
        task.updatedAt = Instant.now(clock)
        return factory.create(task)
    }

    fun changeStatus(userId: Long, taskId: Long, status: TaskStatus): TaskResponse {
        val task = requireOwned(userId, taskId)
        task.status = status
        task.updatedAt = Instant.now(clock)
        return factory.create(task)
    }

    fun delete(userId: Long, taskId: Long) = tasks.delete(requireOwned(userId, taskId))

    private fun requireOwned(userId: Long, taskId: Long): Task =
        tasks.findByIdAndProjectOwnerId(taskId, userId) ?: throw NotFoundException("Task not found")

    private fun findAssignee(id: Long?): User? = id?.let {
        users.findByIdOrNull(it) ?: throw InvalidFieldException("assigneeId", "Assignee does not exist")
    }
}
