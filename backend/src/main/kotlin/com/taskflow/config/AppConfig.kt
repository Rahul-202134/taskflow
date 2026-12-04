package com.taskflow.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.time.Clock

@Configuration
class AppConfig {
    /** Injected so that "today" can be fixed in tests. */
    @Bean
    fun clock(): Clock = Clock.systemDefaultZone()
}
