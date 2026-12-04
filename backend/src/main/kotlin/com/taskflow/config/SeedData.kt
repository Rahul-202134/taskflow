package com.taskflow.config

import com.taskflow.domain.Project
import com.taskflow.domain.Task
import com.taskflow.domain.TaskPriority
import com.taskflow.domain.TaskStatus
import com.taskflow.domain.User
import com.taskflow.repository.ProjectRepository
import com.taskflow.repository.TaskRepository
import com.taskflow.repository.UserRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component
import java.time.LocalDate

@Component
@ConditionalOnProperty("app.seed.enabled", havingValue = "true")
class SeedData(
    private val users: UserRepository,
    private val projects: ProjectRepository,
    private val tasks: TaskRepository,
    private val encoder: PasswordEncoder,
    @Value("\${app.seed.password}") private val password: String,
) : ApplicationRunner {
    override fun run(args: ApplicationArguments) {
        if (users.count() > 0) return
        val demo = users.save(User("Demo User", "demo@taskflow.dev", encoder.encode(password)))
        val mate = users.save(User("Asha Rao", "asha@taskflow.dev", encoder.encode(password)))
        val project = projects.save(Project("Website relaunch", "Sample project", demo))
        val today = LocalDate.now()
        tasks.saveAll(
            listOf(
                Task("Write copy", null, TaskStatus.TODO, TaskPriority.HIGH, today.minusDays(2), demo, project),
                Task("Design homepage", null, TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, today.plusDays(3), mate, project),
                Task("Choose hosting", null, TaskStatus.DONE, TaskPriority.LOW, null, null, project),
            ),
        )
    }
}
