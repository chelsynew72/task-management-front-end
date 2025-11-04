// src/lib/taskService.js
import axiosClient from './axiosClient';

export const taskService = {
  // Read (with filtering/sorting)
  getTasks: (query = {}) => {
    const params = new URLSearchParams(query).toString();
    return axiosClient.get(`/tasks?${params}`);
  },
  // Create
  createTask: (data) => axiosClient.post('/tasks', data),
  // Update
  updateTask: (id, data) => axiosClient.put(`/tasks/${id}`, data),
  // Delete
  deleteTask: (id) => axiosClient.delete(`/tasks/${id}`),
};