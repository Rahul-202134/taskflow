package com.taskflow.service

import com.taskflow.domain.Project
import com.taskflow.domain.TaskStatus
import com.taskflow.dto.ProjectRequest
import com.taskflow.dto.ProjectResponse
import com.taskflow.dto.SummaryResponse
import com.taskflow.mapper.toResponse
import com.taskflow.repository.ProjectRepository
import com.taskflow.repository.TaskRepository
import com.taskflow.repository.UserRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.LocalDate

@Service
@Transactional
class ProjectService(
    private val projects: ProjectRepository,
    private val tasks: TaskRepository,
    private val users: UserRepository,
    private val clock: Clock,
) {
    @Transactional(readOnly = true)
    fun list(userId: Long): List<ProjectResponse> =
        projects.findAllByOwnerIdOrderByCreatedAtDesc(userId).map { it.toResponse() }

    fun create(userId: Long, request: ProjectRequest): ProjectResponse {
        val owner = users.getReferenceById(userId)
        return projects.save(Project(request.name.trim(), request.description, owner)).toResponse()
    }

    /** Ownership check. Someone else's project looks the same as a missing one (404). */
    @Transactional(readOnly = true)
    fun requireOwned(userId: Long, projectId: Long): Project =
        projects.findByIdAndOwnerId(projectId, userId) ?: throw NotFoundException("Project not found")

    @Transactional(readOnly = true)
    fun summary(userId: Long, projectId: Long): SummaryResponse {
        requireOwned(userId, projectId)
        return SummaryResponse(
            counts = TaskStatus.entries.associateWith { tasks.countByProjectIdAndStatus(projectId, it) },
            overdue = tasks.countByProjectIdAndStatusNotAndDueDateBefore(projectId, TaskStatus.DONE, LocalDate.now(clock)),
        )
    }
}
