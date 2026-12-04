package com.taskflow

import com.fasterxml.jackson.databind.ObjectMapper
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post

@SpringBootTest(properties = ["app.seed.enabled=false"])
@AutoConfigureMockMvc
class ApiIntegrationTest(
    @Autowired private val mvc: MockMvc,
    @Autowired private val mapper: ObjectMapper,
) {
    private fun send(url: String, body: Any, token: String? = null) = mvc.post(url) {
        contentType = MediaType.APPLICATION_JSON
        content = mapper.writeValueAsString(body)
        token?.let { header("Authorization", "Bearer $it") }
    }

    private fun tokenFor(email: String): String {
        send("/api/auth/register", mapOf("name" to "N", "email" to email, "password" to "password123"))
            .andExpect { status { isCreated() } }
        val body = send("/api/auth/login", mapOf("email" to email, "password" to "password123"))
            .andReturn().response.contentAsString
        return mapper.readTree(body)["token"].asText()
    }

    @Test
    fun `protected endpoints need a token`() {
        mvc.get("/api/projects").andExpect { status { isUnauthorized() } }
    }

    @Test
    fun `validation, ownership and priority sorting`() {
        val alice = tokenFor("alice@example.com")
        val bob = tokenFor("bob@example.com")
        val created = send("/api/projects", mapOf("name" to "Alpha"), alice).andReturn().response.contentAsString
        val tasksUrl = "/api/projects/${mapper.readTree(created)["id"].asLong()}/tasks"

        send(tasksUrl, mapOf("title" to "", "dueDate" to "2000-01-01"), alice).andExpect {
            status { isBadRequest() }
            jsonPath("$.fieldErrors.title") { exists() }
            jsonPath("$.fieldErrors.dueDate") { exists() }
        }

        listOf("MEDIUM", "HIGH", "LOW").forEach {
            send(tasksUrl, mapOf("title" to it, "priority" to it), alice).andExpect { status { isCreated() } }
        }

        mvc.get("$tasksUrl?sort=priority&direction=DESC&size=2") { header("Authorization", "Bearer $alice") }
            .andExpect {
                status { isOk() }
                jsonPath("$.items[0].title") { value("HIGH") }
                jsonPath("$.items[1].title") { value("MEDIUM") }
                jsonPath("$.totalItems") { value(3) }
            }

        mvc.get(tasksUrl) { header("Authorization", "Bearer $bob") }.andExpect { status { isNotFound() } }
    }
}
