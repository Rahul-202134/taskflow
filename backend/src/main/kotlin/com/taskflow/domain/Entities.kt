package com.taskflow.domain

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import java.time.Instant
import java.time.LocalDate

enum class TaskStatus { TODO, IN_PROGRESS, DONE }

enum class TaskPriority { LOW, MEDIUM, HIGH }

@Entity
@Table(name = "users")
class User(
    @Column(nullable = false) var name: String,
    @Column(nullable = false, unique = true) var email: String,
    @Column(nullable = false) var passwordHash: String,
    @Column(nullable = false) val createdAt: Instant = Instant.now(),
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) val id: Long = 0,
)

@Entity
@Table(name = "projects")
class Project(
    @Column(nullable = false) var name: String,
    @Column(length = 2000) var description: String?,
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "owner_id") val owner: User,
    @Column(nullable = false) val createdAt: Instant = Instant.now(),
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) val id: Long = 0,
)

@Entity
@Table(name = "tasks")
class Task(
    @Column(nullable = false, length = 120) var title: String,
    @Column(length = 2000) var description: String?,
    @Enumerated(EnumType.STRING) @Column(nullable = false) var status: TaskStatus,
    @Enumerated(EnumType.STRING) @Column(nullable = false) var priority: TaskPriority,
    var dueDate: LocalDate?,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "assignee_id") var assignee: User?,
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "project_id") val project: Project,
    @Column(nullable = false) val createdAt: Instant = Instant.now(),
    @Column(nullable = false) var updatedAt: Instant = createdAt,
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) val id: Long = 0,
) {
    fun isOverdue(today: LocalDate): Boolean =
        status != TaskStatus.DONE && dueDate?.isBefore(today) == true
}
