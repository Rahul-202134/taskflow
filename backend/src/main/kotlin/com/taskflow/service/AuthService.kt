package com.taskflow.service

import com.taskflow.domain.User
import com.taskflow.dto.AuthResponse
import com.taskflow.dto.LoginRequest
import com.taskflow.dto.RegisterRequest
import com.taskflow.dto.UserResponse
import com.taskflow.mapper.toResponse
import com.taskflow.repository.UserRepository
import com.taskflow.security.JwtService
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional
class AuthService(
    private val users: UserRepository,
    private val encoder: PasswordEncoder,
    private val jwt: JwtService,
) {
    fun register(request: RegisterRequest): UserResponse {
        val email = request.email.trim().lowercase()
        if (users.existsByEmail(email)) throw ConflictException("Email is already registered")
        val user = User(request.name.trim(), email, encoder.encode(request.password))
        return users.save(user).toResponse()
    }

    fun login(request: LoginRequest): AuthResponse {
        val user = users.findByEmail(request.email.trim().lowercase())
        if (user == null || !encoder.matches(request.password, user.passwordHash)) {
            throw InvalidCredentialsException()
        }
        return AuthResponse(jwt.issue(user.id), user.toResponse())
    }

    /** Needed by the assignee picker. */
    @Transactional(readOnly = true)
    fun listUsers(): List<UserResponse> = users.findAll().map { it.toResponse() }
}
