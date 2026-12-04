package com.taskflow.security

import io.jsonwebtoken.JwtException
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.time.Clock
import java.time.Duration
import java.util.Date
import javax.crypto.SecretKey

@Service
class JwtService(
    @Value("\${app.jwt.secret:}") secret: String,
    @Value("\${app.jwt.ttl:PT2H}") private val ttl: Duration,
    private val clock: Clock,
) {
    private val key: SecretKey =
        if (secret.isBlank()) Jwts.SIG.HS256.key().build() else Keys.hmacShaKeyFor(secret.toByteArray())

    fun issue(userId: Long): String {
        val now = clock.instant()
        return Jwts.builder()
            .subject(userId.toString())
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plus(ttl)))
            .signWith(key)
            .compact()
    }

    /** Returns the user id, or null if the token is invalid or expired. */
    fun verify(token: String): Long? = try {
        Jwts.parser()
            .verifyWith(key)
            .clock { Date.from(clock.instant()) }
            .build()
            .parseSignedClaims(token)
            .payload.subject.toLongOrNull()
    } catch (e: JwtException) {
        null
    } catch (e: IllegalArgumentException) {
        null
    }
}
