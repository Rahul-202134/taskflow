package com.taskflow.repository

import com.taskflow.domain.Project
import com.taskflow.domain.Task
import com.taskflow.domain.TaskStatus
import com.taskflow.domain.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.JpaSpecificationExecutor
import java.time.LocalDate

interface UserRepository : JpaRepository<User, Long> {
    fun findByEmail(email: String): User?
    fun existsByEmail(email: String): Boolean
}

interface ProjectRepository : JpaRepository<Project, Long> {
    fun findAllByOwnerIdOrderByCreatedAtDesc(ownerId: Long): List<Project>
    fun findByIdAndOwnerId(id: Long, ownerId: Long): Project?
}

interface TaskRepository : JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {
    fun findByIdAndProjectOwnerId(id: Long, ownerId: Long): Task?
    fun countByProjectIdAndStatus(projectId: Long, status: TaskStatus): Long
    fun countByProjectIdAndStatusNotAndDueDateBefore(projectId: Long, status: TaskStatus, date: LocalDate): Long
}
