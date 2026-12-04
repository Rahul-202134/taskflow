package com.taskflow.query

import com.taskflow.domain.Task
import com.taskflow.domain.TaskPriority
import jakarta.persistence.criteria.CriteriaBuilder
import jakarta.persistence.criteria.Order
import jakarta.persistence.criteria.Root
import org.springframework.data.jpa.domain.Specification
import java.time.LocalDate

enum class SortDirection { ASC, DESC }

/** Strategy: one implementation of the ordering per sort key. */
enum class TaskSort {
    CREATED_AT {
        override fun orders(root: Root<Task>, cb: CriteriaBuilder, direction: SortDirection) =
            listOf(direction.order(cb, root.get<Any>("createdAt")))
    },
    DUE_DATE {
        override fun orders(root: Root<Task>, cb: CriteriaBuilder, direction: SortDirection): List<Order> {
            val dueDate = root.get<LocalDate>("dueDate")
            // Tasks without a due date go last in both directions.
            val nullsLast = cb.selectCase<Int>().`when`(cb.isNull(dueDate), 1).otherwise(0)
            return listOf(cb.asc(nullsLast), direction.order(cb, dueDate))
        }
    },
    PRIORITY {
        override fun orders(root: Root<Task>, cb: CriteriaBuilder, direction: SortDirection): List<Order> {
            // Rank explicitly: the enum is stored as text, which would sort alphabetically.
            val priority = root.get<TaskPriority>("priority")
            val rank = cb.selectCase<Int>()
                .`when`(cb.equal(priority, TaskPriority.LOW), 0)
                .`when`(cb.equal(priority, TaskPriority.MEDIUM), 1)
                .otherwise(2)
            return listOf(direction.order(cb, rank))
        }
    };

    abstract fun orders(root: Root<Task>, cb: CriteriaBuilder, direction: SortDirection): List<Order>

    fun applyTo(spec: Specification<Task>, direction: SortDirection) = Specification<Task> { root, query, cb ->
        // The pagination count query must not be ordered.
        if (query != null && query.resultType != java.lang.Long::class.java && query.resultType != Long::class.java) {
            query.orderBy(orders(root, cb, direction) + cb.asc(root.get<Long>("id")))
        }
        spec.toPredicate(root, query!!, cb)
    }

    companion object {
        fun from(value: String): TaskSort = when (value) {
            "createdAt" -> CREATED_AT
            "dueDate" -> DUE_DATE
            "priority" -> PRIORITY
            else -> throw IllegalArgumentException("sort must be one of: createdAt, dueDate, priority")
        }
    }
}

private fun SortDirection.order(cb: CriteriaBuilder, expression: jakarta.persistence.criteria.Expression<*>): Order =
    if (this == SortDirection.ASC) cb.asc(expression) else cb.desc(expression)
