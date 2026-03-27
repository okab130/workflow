package com.workflow.application.service;

import com.workflow.domain.model.Task;
import com.workflow.domain.repository.TaskRepository;
import com.workflow.presentation.dto.request.CreateTaskRequest;
import com.workflow.presentation.dto.request.UpdateTaskRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;

    public List<Task> getTasks(String projectId) {
        if (projectId != null && !projectId.isBlank()) {
            return taskRepository.findByProjectId(projectId);
        }
        return taskRepository.findAll();
    }

    public Task getTaskById(String id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
    }

    public Task createTask(CreateTaskRequest req) {
        // Validate no circular dependencies
        if (req.getDependencies() != null && !req.getDependencies().isEmpty()) {
            validateNoCycles(null, req.getDependencies());
        }

        Task task = Task.builder()
                .projectId(req.getProjectId())
                .title(req.getTitle())
                .description(req.getDescription())
                .assigneeId(req.getAssigneeId())
                .assigneeName(req.getAssigneeName())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .progress(0)
                .status(req.getStatus() != null ? req.getStatus() : "not_started")
                .priority(req.getPriority() != null ? req.getPriority() : "medium")
                .dependencies(req.getDependencies() != null ? req.getDependencies() : List.of())
                .parentTaskId(req.getParentTaskId())
                .order(req.getOrder())
                .color(req.getColor())
                .createdBy(req.getCreatedBy())
                .createdAt(new Date())
                .updatedAt(new Date())
                .build();

        return taskRepository.save(task);
    }

    public Task updateTask(String id, UpdateTaskRequest req) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Task not found: " + id));

        if (req.getTitle() != null) existing.setTitle(req.getTitle());
        if (req.getDescription() != null) existing.setDescription(req.getDescription());
        if (req.getAssigneeId() != null) existing.setAssigneeId(req.getAssigneeId());
        if (req.getAssigneeName() != null) existing.setAssigneeName(req.getAssigneeName());
        if (req.getStartDate() != null) existing.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) existing.setEndDate(req.getEndDate());
        if (req.getProgress() != null) existing.setProgress(req.getProgress());
        if (req.getStatus() != null) existing.setStatus(req.getStatus());
        if (req.getPriority() != null) existing.setPriority(req.getPriority());
        if (req.getColor() != null) existing.setColor(req.getColor());
        if (req.getDependencies() != null) {
            validateNoCycles(id, req.getDependencies());
            existing.setDependencies(req.getDependencies());
        }
        existing.setUpdatedAt(new Date());

        return taskRepository.save(existing);
    }

    public void deleteTask(String id) {
        taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
        taskRepository.deleteById(id);
    }

    public Task updateProgress(String id, int progress) {
        if (progress < 0 || progress > 100) {
            throw new IllegalArgumentException("Progress must be between 0 and 100");
        }
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
        task.setProgress(progress);
        if (progress == 100) {
            task.setStatus("completed");
        } else if (progress > 0) {
            task.setStatus("in_progress");
        }
        task.setUpdatedAt(new Date());
        return taskRepository.save(task);
    }

    private void validateNoCycles(String taskId, List<String> dependencies) {
        // Detect direct self-reference
        if (taskId != null && dependencies.contains(taskId)) {
            throw new IllegalArgumentException("Task cannot depend on itself");
        }
        // For full cycle detection in a real system, a DFS/BFS across all tasks would be performed.
        // This is a lightweight guard for the most obvious cases.
    }
}
