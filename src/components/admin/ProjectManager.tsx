'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Save, X, Upload, Image as ImageIcon } from 'lucide-react';
import { Project } from '@/types';
import { apiClient } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';

interface ProjectManagerProps {
  className?: string;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ className }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getProjects({ limit: 100 });
      setProjects(response.projects);
    } catch (error: any) {
      console.error('Failed to fetch projects:', error);
      if (error.message.includes('Authentication required')) {
        setError('Demo mode: Project management not available');
      } else {
        setError('Failed to load projects');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = () => {
    const newProject: Project = {
      title: '',
      description: '',
      shortDescription: '',
      category: 'web',
      status: 'planned',
      featured: false,
      technologies: [],
      tags: [],
      features: [],
      links: {
        live: '',
        github: '',
        demo: ''
      },
      images: []
    };
    setEditingProject(newProject);
    setIsEditing(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject({ ...project });
    setIsEditing(true);
  };

  const handleSaveProject = async () => {
    if (!editingProject) return;

    try {
      if (editingProject._id) {
        await apiClient.updateProject(editingProject._id, editingProject);
        setSuccess('Project updated successfully!');
      } else {
        await apiClient.createProject(editingProject);
        setSuccess('Project created successfully!');
      }
      
      setIsEditing(false);
      setEditingProject(null);
      await fetchProjects();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Failed to save project:', error);
      if (error.message.includes('Authentication required')) {
        setError('Demo mode: Project saving not available');
      } else {
        setError('Failed to save project');
      }
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await apiClient.deleteProject(projectId);
      setSuccess('Project deleted successfully!');
      await fetchProjects();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Failed to delete project:', error);
      if (error.message.includes('Authentication required')) {
        setError('Demo mode: Project deletion not available');
      } else {
        setError('Failed to delete project');
      }
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingProject(null);
  };

  const updateEditingProject = (field: keyof Project, value: any) => {
    if (!editingProject) return;
    setEditingProject({ ...editingProject, [field]: value });
  };

  const addTechnology = () => {
    if (!editingProject) return;
    const tech = prompt('Enter technology name:');
    if (tech && !editingProject.technologies.includes(tech)) {
      updateEditingProject('technologies', [...editingProject.technologies, tech]);
    }
  };

  const removeTechnology = (index: number) => {
    if (!editingProject) return;
    const newTechs = editingProject.technologies.filter((_, i) => i !== index);
    updateEditingProject('technologies', newTechs);
  };

  const addTag = () => {
    if (!editingProject) return;
    const tag = prompt('Enter tag:');
    if (tag && !editingProject.tags.includes(tag)) {
      updateEditingProject('tags', [...editingProject.tags, tag]);
    }
  };

  const removeTag = (index: number) => {
    if (!editingProject) return;
    const newTags = editingProject.tags.filter((_, i) => i !== index);
    updateEditingProject('tags', newTags);
  };

  const addFeature = () => {
    if (!editingProject) return;
    const feature = prompt('Enter feature:');
    if (feature && !editingProject.features.includes(feature)) {
      updateEditingProject('features', [...editingProject.features, feature]);
    }
  };

  const removeFeature = (index: number) => {
    if (!editingProject) return;
    const newFeatures = editingProject.features.filter((_, i) => i !== index);
    updateEditingProject('features', newFeatures);
  };

  return (
    <div className={cn("project-manager", className)}>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Project Management
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Create, edit, and manage your portfolio projects.
            </p>
          </div>
          <button
            onClick={handleCreateProject}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Status Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
          >
            <p className="text-red-800 dark:text-red-200">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
            >
              Dismiss
            </button>
          </motion.div>
        )}
        
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
          >
            <p className="text-green-800 dark:text-green-200">{success}</p>
            <button
              onClick={() => setSuccess(null)}
              className="mt-2 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-300">Loading projects...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                  {project.title}
                </h3>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleEditProject(project)}
                    className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title="Edit project"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project._id!)}
                    className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    title="Delete project"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                {project.shortDescription}
              </p>
              
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span className="capitalize">{project.category}</span>
                <span>{formatDate(project.createdAt)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditing && editingProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleCancelEdit}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {editingProject._id ? 'Edit Project' : 'Create Project'}
                </h3>
                <button
                  onClick={handleCancelEdit}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  title="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-80px)] p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={editingProject.title}
                        onChange={(e) => updateEditingProject('title', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800"
                        placeholder="Project title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Short Description *
                      </label>
                      <textarea
                        rows={3}
                        value={editingProject.shortDescription}
                        onChange={(e) => updateEditingProject('shortDescription', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800"
                        placeholder="Brief project description"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        rows={4}
                        value={editingProject.description}
                        onChange={(e) => updateEditingProject('description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800"
                        placeholder="Detailed project description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Category
                        </label>
                        <select
                          value={editingProject.category}
                          onChange={(e) => updateEditingProject('category', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800"
                          title="Select project category"
                        >
                          <option value="web">Web</option>
                          <option value="mobile">Mobile</option>
                          <option value="desktop">Desktop</option>
                          <option value="game">Game</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Status
                        </label>
                        <select
                          value={editingProject.status}
                          onChange={(e) => updateEditingProject('status', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800"
                          title="Select project status"
                        >
                          <option value="planned">Planned</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={editingProject.featured}
                        onChange={(e) => updateEditingProject('featured', e.target.checked)}
                        className="rounded border-gray-300 dark:border-gray-600"
                      />
                      <label htmlFor="featured" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Featured Project
                      </label>
                    </div>
                  </div>

                  {/* Technologies, Tags, Features */}
                  <div className="space-y-4">
                    {/* Technologies */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Technologies
                        </label>
                        <button
                          onClick={addTechnology}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm"
                        >
                          + Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {editingProject.technologies.map((tech, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-sm"
                          >
                            {tech}
                            <button
                              onClick={() => removeTechnology(index)}
                              className="ml-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                              title={`Remove ${tech}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Tags
                        </label>
                        <button
                          onClick={addTag}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm"
                        >
                          + Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {editingProject.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded text-sm"
                          >
                            {tag}
                            <button
                              onClick={() => removeTag(index)}
                              className="ml-1 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Features
                        </label>
                        <button
                          onClick={addFeature}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm"
                        >
                          + Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {editingProject.features.map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded"
                          >
                            <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                            <button
                              onClick={() => removeFeature(index)}
                              className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Links */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Links</h4>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Live URL
                        </label>
                        <input
                          type="url"
                          value={editingProject.links.live || ''}
                          onChange={(e) => updateEditingProject('links', { ...editingProject.links, live: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-sm"
                          placeholder="https://example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          GitHub URL
                        </label>
                        <input
                          type="url"
                          value={editingProject.links.github || ''}
                          onChange={(e) => updateEditingProject('links', { ...editingProject.links, github: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-sm"
                          placeholder="https://github.com/username/repo"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Demo URL
                        </label>
                        <input
                          type="url"
                          value={editingProject.links.demo || ''}
                          onChange={(e) => updateEditingProject('links', { ...editingProject.links, demo: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-sm"
                          placeholder="https://demo.example.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProject}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save size={16} />
                  <span>Save Project</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectManager;
