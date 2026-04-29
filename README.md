# Spring Boot JDBC PostgreSQL Project Walkthrough

I have successfully created the complete Spring Boot project using Java, JDBC (without JPA/Hibernate), and PostgreSQL. 

The project follows the layered architecture: `Controller` -> `Service` -> `Repository`. It includes full exception handling and `ResponseEntity` for clear API responses.

Here is a guide on how to configure, run, and test the API.

## Project Structure
```text
src/main/java/com/example/studentmgmt
 ├── StudentManagementApplication.java
 ├── controller/StudentController.java
 ├── service/StudentService.java
 ├── repository/StudentRepository.java
 ├── model/Student.java
 └── exception/
      ├── GlobalExceptionHandler.java
      └── ResourceNotFoundException.java
src/main/resources
 ├── application.properties
 └── schema.sql
pom.xml
```

## Setup & Running the Project

### 1. Database Setup
Ensure you have PostgreSQL installed and running. Create a new database named `studentdb`:
```sql
CREATE DATABASE studentdb;
```

### 2. Update Configuration
In `src/main/resources/application.properties`, verify the database connection details:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/studentdb
spring.datasource.username=postgres
spring.datasource.password=123456
```

### 3. Run the Application
You can run the application using Maven:
```bash
mvn spring-boot:run
```
*(Alternatively, you can run the `StudentManagementApplication` class directly from your IDE.)*

The `schema.sql` file will automatically run on startup and create the `students` table if it doesn't already exist.

---

## REST API Endpoints & Sample JSON Requests/Responses

### 1. Create a Student (POST)
**Endpoint:** `POST http://localhost:8080/students`

**Request Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "course": "Computer Science"
}
```

**Response (201 Created):**
```json
{
  "message": "Student created successfully."
}
```

### 2. Get All Students (GET)
**Endpoint:** `GET http://localhost:8080/students`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "course": "Computer Science"
  }
]
```

### 3. Get Student by ID (GET)
**Endpoint:** `GET http://localhost:8080/students/1`

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@example.com",
  "course": "Computer Science"
}
```
*(If the student is not found, you will get a 404 Not Found response due to the `GlobalExceptionHandler`)*

### 4. Update a Student (PUT)
**Endpoint:** `PUT http://localhost:8080/students/1`

**Request Body (JSON):**
```json
{
  "name": "Johnathan Doe",
  "email": "john.doe@newdomain.com",
  "course": "Information Technology"
}
```

**Response (200 OK):**
```json
{
  "message": "Student updated successfully."
}
```

### 5. Delete a Student (DELETE)
**Endpoint:** `DELETE http://localhost:8080/students/1`

**Response (200 OK):**
```json
{
  "message": "Student deleted successfully."
}
```
