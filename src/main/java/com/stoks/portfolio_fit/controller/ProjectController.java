package com.stoks.portfolio_fit.controller;

import com.stoks.portfolio_fit.domain.Project;
import com.stoks.portfolio_fit.dto.AddImageRequest;
import com.stoks.portfolio_fit.service.ProjectService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // ---------- Rotas públicas ----------

    @GetMapping("/public")
    public List<Project> listPublished() {
        return projectService.findPublished();
    }

    @GetMapping("/public/{id}")
    public Project getPublishedById(@PathVariable Long id) {
        Project project = projectService.findById(id);

        if (!project.isPublished()) {
            throw new RuntimeException("Projeto não encontrado");
        }

        return project;
    }

    // ---------- Rotas administrativas ----------

    @GetMapping
    public List<Project> listAll() {
        return projectService.findAllForAdmin();
    }

    @GetMapping("/{id}")
    public Project getById(@PathVariable Long id) {
        return projectService.findById(id);
    }

    @PostMapping
    public Project create(@RequestBody Project project) {
        return projectService.create(project);
    }

    @PutMapping("/{id}")
    public Project update(@PathVariable Long id, @RequestBody Project project) {
        return projectService.update(id, project);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        projectService.delete(id);
    }

    @PostMapping("/{id}/images")
    public Project addImage(@PathVariable Long id, @RequestBody AddImageRequest request) {
        return projectService.addImage(id, request.getUrl());
    }

    @DeleteMapping("/{id}/images/{imageId}")
    public Project removeImage(@PathVariable Long id, @PathVariable Long imageId) {
        return projectService.removeImage(id, imageId);
    }

    @PutMapping("/{id}/images/reorder")
    public Project reorderImages(@PathVariable Long id, @RequestBody List<Long> orderedImageIds) {
        return projectService.reorderImages(id, orderedImageIds);
    }
}