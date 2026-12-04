package com.taskflow.service

class NotFoundException(message: String) : RuntimeException(message)
class ConflictException(message: String) : RuntimeException(message)
class InvalidCredentialsException : RuntimeException("Invalid email or password")
class InvalidFieldException(val field: String, message: String) : RuntimeException(message)
