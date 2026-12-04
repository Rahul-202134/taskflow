package com.taskflow.query

import com.taskflow.domain.Task
import com.taskflow.domain.TaskPriority
import com.taskflow.domain.TaskStatus
import org.springframework.data.jpa.domain.Specification

data class TaskFilter(
    val status: TaskStatus? = null,
    val priority: TaskPriority? = null,
    val assignee: Long? = null,
)

/** Strategy: each filter decides whether it applies and builds its own predicate. */
object TaskFilters {
    private val strategies: List<(TaskFilter) -> Specification<Task>?> = listOf(
        { f -> f.status?.let { v -> Specification<Task> { root, _, cb -> cb.equal(root.get<TaskStatus>("status"), v) } } },
        { f -> f.priority?.let { v -> Specification<Task> { root, _, cb -> cb.equal(root.get<TaskPriority>("priority"), v) } } },
        { f -> f.assignee?.let { v -> Specification<Task> { root, _, cb -> cb.equal(root.get<Any>("assignee").get<Long>("id"), v) } } },
    )

    fun build(projectId: Long, filter: TaskFilter): Specification<Task> {
        val inProject = Specification<Task> { root, _, cb ->
            cb.equal(root.get<Any>("project").get<Long>("id"), projectId)
        }
        return strategies.mapNotNull { it(filter) }.fold(inProject) { all, next -> all.and(next) }
    }
}
