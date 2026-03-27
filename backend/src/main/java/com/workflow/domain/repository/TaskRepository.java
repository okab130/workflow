package com.workflow.domain.repository;

import com.workflow.domain.model.Task;

import java.util.List;
import java.util.Optional;

public interface TaskRepository {
    List<Task> findAll();
    List<Task> findByProjectId(String projectId);
    Optional<Task> findById(String id);
    Task save(Task task);
    void deleteById(String id);
}
