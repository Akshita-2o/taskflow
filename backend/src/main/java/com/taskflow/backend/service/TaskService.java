package com.taskflow.backend.service;

import com.taskflow.backend.dto.TaskRequest;
import com.taskflow.backend.model.Task;
import com.taskflow.backend.model.User;
import com.taskflow.backend.repository.TaskRepository;
import com.taskflow.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public Task createTask(TaskRequest request, User createdBy) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(Task.Status.TODO);
        task.setCreatedBy(createdBy);
        if (request.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
        }
        return taskRepository.save(task);
    }

    public List<Task> getAllTasks(String status, Long assignedToId) {
        if (status != null && assignedToId != null) {
            User user = userRepository.findById(assignedToId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return taskRepository.findByAssignedToAndStatus(user, Task.Status.valueOf(status));
        } else if (status != null) {
            return taskRepository.findByStatus(Task.Status.valueOf(status));
        } else if (assignedToId != null) {
            User user = userRepository.findById(assignedToId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return taskRepository.findByAssignedTo(user);
        }
        return taskRepository.findAll();
    }

    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
    }

    public Task updateTask(Long id, TaskRequest request, User currentUser) {
        Task task = getTaskById(id);

        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;
        boolean isCreator = task.getCreatedBy() != null && task.getCreatedBy().getId().equals(currentUser.getId());
        boolean isAssignee = task.getAssignedTo() != null && task.getAssignedTo().getId().equals(currentUser.getId());

        if (!isAdmin && !isCreator && !isAssignee) {
            throw new RuntimeException("You are not allowed to update this task");
        }

        task.setTitle(request.getTitle());
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            task.setStatus(Task.Status.valueOf(request.getStatus()));
        }
        if (request.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
        }
        return taskRepository.save(task);
    }

    public void deleteTask(Long id, User currentUser) {
        Task task = getTaskById(id);

        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;
        boolean isCreator = task.getCreatedBy() != null && task.getCreatedBy().getId().equals(currentUser.getId());

        if (!isAdmin && !isCreator) {
            throw new RuntimeException("You are not allowed to delete this task");
        }
        taskRepository.deleteById(id);
    }
}