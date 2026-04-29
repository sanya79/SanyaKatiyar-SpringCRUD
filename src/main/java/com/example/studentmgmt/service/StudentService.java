package com.example.studentmgmt.service;

import com.example.studentmgmt.exception.ResourceNotFoundException;
import com.example.studentmgmt.model.Student;
import com.example.studentmgmt.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private static final Logger logger = LoggerFactory.getLogger(StudentService.class);

    @Autowired
    private StudentRepository studentRepository;

    // Create a new student
    public String createStudent(Student student) {
        logger.debug("Saving new student: {}", student.getEmail());
        int result = studentRepository.save(student);
        if (result > 0) {
            logger.info("Student created successfully");
            return "Student created successfully.";
        } else {
            logger.error("Failed to create student");
            return "Failed to create student.";
        }
    }

    // Get all students
    public List<Student> getAllStudents() {
        logger.debug("Fetching all students from the database");
        return studentRepository.findAll();
    }

    // Get student by ID
    public Student getStudentById(Integer id) {
        logger.debug("Fetching student with ID: {}", id);
        return studentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Student not found with id: {}", id);
                    return new ResourceNotFoundException("Student not found with id: " + id);
                });
    }

    // Update student
    public String updateStudent(Integer id, Student studentDetails) {
        logger.debug("Updating student with ID: {}", id);
        // Check if student exists
        studentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Student not found with id: {}", id);
                    return new ResourceNotFoundException("Student not found with id: " + id);
                });

        int result = studentRepository.update(id, studentDetails);
        if (result > 0) {
            logger.info("Student updated successfully");
            return "Student updated successfully.";
        } else {
            logger.error("Failed to update student");
            return "Failed to update student.";
        }
    }

    // Delete student
    public String deleteStudent(Integer id) {
        logger.debug("Deleting student with ID: {}", id);
        // Check if student exists
        studentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Student not found with id: {}", id);
                    return new ResourceNotFoundException("Student not found with id: " + id);
                });

        int result = studentRepository.deleteById(id);
        if (result > 0) {
            logger.info("Student deleted successfully");
            return "Student deleted successfully.";
        } else {
            logger.error("Failed to delete student");
            return "Failed to delete student.";
        }
    }
}
