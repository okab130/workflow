package com.workflow.presentation.controller;

import com.workflow.application.service.TaskService;
import com.workflow.domain.model.Task;
import com.workflow.presentation.dto.request.CreateTaskRequest;
import com.workflow.presentation.dto.request.UpdateTaskRequest;
import com.workflow.presentation.dto.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Task>>> getTasks(
            @RequestParam(required = false) String projectId) {
        List<Task> tasks = taskService.getTasks(projectId);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> getTask(@PathVariable String id) {
        Task task = taskService.getTaskById(id);
        return ResponseEntity.ok(ApiResponse.success(task));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Task>> createTask(@Valid @RequestBody CreateTaskRequest req) {
        Task task = taskService.createTask(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(task, "Task created successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> updateTask(
            @PathVariable String id,
            @Valid @RequestBody UpdateTaskRequest req) {
        Task task = taskService.updateTask(id, req);
        return ResponseEntity.ok(ApiResponse.success(task, "Task updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable String id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Task deleted successfully"));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<ApiResponse<Task>> updateProgress(
            @PathVariable String id,
            @RequestBody Map<String, Integer> body) {
        Integer progress = body.get("progress");
        if (progress == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("'progress' field is required"));
        }
        Task task = taskService.updateProgress(id, progress);
        return ResponseEntity.ok(ApiResponse.success(task, "Progress updated"));
    }
}
