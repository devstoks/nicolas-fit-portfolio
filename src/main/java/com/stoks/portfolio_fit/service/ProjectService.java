package com.stoks.portfolio_fit.service;

import com.stoks.portfolio_fit.domain.Project;
import com.stoks.portfolio_fit.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import  com.stoks.portfolio_fit.domain.ProjectImage;
import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public List<Project> findAllForAdmin() {
        return projectRepository.findAll();
    }

    public List<Project> findPublished() {
        return projectRepository.findByPublishedTrueOrderByDisplayOrderAsc();
    }

    public Project findById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Projeto não encontrado"));
    }

    public Project create(Project project) {
        return projectRepository.save(project);
    }

    public Project update(Long id, Project updatedData) {
        Project existing = findById(id);

        existing.setTitle(updatedData.getTitle());
        existing.setDescription(updatedData.getDescription());
        existing.setCategory(updatedData.getCategory());
        existing.setThumbnail(updatedData.getThumbnail());
        existing.setHeroImage(updatedData.getHeroImage());
        existing.setBackgroundImage(updatedData.getBackgroundImage());
        existing.setPublished(updatedData.isPublished());
        existing.setDisplayOrder(updatedData.getDisplayOrder());
        existing.setTechnologies(updatedData.getTechnologies());
        existing.setLinks(updatedData.getLinks());

        return projectRepository.save(existing);
    }

    public void delete(Long id) {
        Project project = findById(id);
        projectRepository.delete(project);
    }

    public Project addImage(Long projectId, String imageUrl) {
        Project project = findById(projectId);

        int nextPosition = project.getImages().size();

        ProjectImage image = new ProjectImage(imageUrl, nextPosition, project);
        project.getImages().add(image);

        return projectRepository.save(project);
    }

    public Project removeImage(Long projectId, Long imageId) {
        Project project = findById(projectId);

        project.getImages().removeIf(img -> img.getId().equals(imageId));

        reindexPositions(project);

        return projectRepository.save(project);
    }

    public Project reorderImages(Long projectId, List<Long> orderedImageIds) {
        Project project = findById(projectId);

        for (int i = 0; i < orderedImageIds.size(); i++) {
            Long imageId = orderedImageIds.get(i);
            int position = i;

            project.getImages().stream()
                    .filter(img -> img.getId().equals(imageId))
                    .findFirst()
                    .ifPresent(img -> img.setPosition(position));
        }

        return projectRepository.save(project);
    }

    private void reindexPositions(Project project) {
        List<ProjectImage> images = project.getImages();
        for (int i = 0; i < images.size(); i++) {
            images.get(i).setPosition(i);
        }
    }
}