package com.taskflow

import com.taskflow.domain.Project
import com.taskflow.domain.Task
import com.taskflow.domain.TaskPriority
import com.taskflow.domain.TaskStatus
import com.taskflow.domain.User
import com.taskflow.dto.CreateTaskRequest
import com.taskflow.mapper.TaskResponseFactory
import com.taskflow.repository.TaskRepository
import com.taskflow.repository.UserRepository
import com.taskflow.service.InvalidFieldException
import com.taskflow.service.NotFoundException
import com.taskflow.service.ProjectService
import com.taskflow.service.TaskService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.Optional

class TaskServiceTest {
    private val clock = Clock.fixed(Instant.parse("2026-01-15T10:00:00Z"), ZoneOffset.UTC)
    private val tasks = mockk<TaskRepository>(relaxUnitFun = true)
    private val users = mockk<UserRepository>()
    private val projects = mockk<ProjectService>()
    private val service = TaskService(tasks, users, projects, TaskResponseFactory(clock), clock)

    private val owner = User("Owner", "o@example.com", "hash", id = 1)
    private val project = Project("P", null, owner, id = 10)

    private fun task(due: LocalDate?) =
        Task("T", null, TaskStatus.TODO, TaskPriority.LOW, due, null, project, id = 5)

    @Test
    fun `changeStatus updates status and clears overdue when done`() {
        val existing = task(LocalDate.of(2026, 1, 1))
        every { tasks.findByIdAndProjectOwnerId(5, 1) } returns existing

        val result = service.changeStatus(1, 5, TaskStatus.DONE)

        assertEquals(TaskStatus.DONE, result.status)
        assertEquals(false, result.overdue)
        assertEquals(clock.instant(), existing.updatedAt)
    }

    @Test
    fun `unfinished task past its due date is overdue`() {
        every { tasks.findByIdAndProjectOwnerId(5, 1) } returns task(LocalDate.of(2026, 1, 14))

        assertTrue(service.changeStatus(1, 5, TaskStatus.IN_PROGRESS).overdue)
    }

    @Test
    fun `cannot delete a task owned by someone else`() {
        every { tasks.findByIdAndProjectOwnerId(5, 2) } returns null

        assertThrows<NotFoundException> { service.delete(2, 5) }
        verify(exactly = 0) { tasks.delete(any<Task>()) }
    }

    @Test
    fun `create rejects an unknown assignee`() {
        every { projects.requireOwned(1, 10) } returns project
        every { users.findById(99) } returns Optional.empty()

        assertThrows<InvalidFieldException> {
            service.create(1, 10, CreateTaskRequest(title = "T", assigneeId = 99))
        }
        verify(exactly = 0) { tasks.save(any<Task>()) }
    }
}
