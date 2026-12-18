import { authService } from "@/services/auth.service";
import { notesService } from "@/services/notes.service";
import { profileService } from "@/services/profile.service";
import { tagsService } from "@/services/tags.service";
import type { AppGateway } from "./app.gateway";

export const appGateway: AppGateway = {
  listNotes(view) {
    return notesService.list(view);
  },

  searchNotes(query, view) {
    return notesService.search(query, view);
  },

  getNoteById(id) {
    return notesService.getById(id);
  },

  createNote(input) {
    return notesService.create(input);
  },

  updateNote(id, input) {
    return notesService.update(id, input);
  },

  deleteNote(id) {
    return notesService.delete(id);
  },

  toggleFavoriteNote(id) {
    return notesService.toggleFavorite(id);
  },

  archiveNote(id) {
    return notesService.archive(id);
  },

  unarchiveNote(id) {
    return notesService.unarchive(id);
  },

  trashNote(id) {
    return notesService.trash(id);
  },

  restoreNote(id) {
    return notesService.restore(id);
  },

  getTagsByNote(noteId) {
    return notesService.getTagsByNote(noteId);
  },

  assignTag(noteId, tagId) {
    return notesService.assignTag(noteId, tagId);
  },

  unassignTag(noteId, tagId) {
    return notesService.unassignTag(noteId, tagId);
  },

  listTags() {
    return tagsService.list();
  },

  getTagById(id) {
    return tagsService.getById(id);
  },

  getNotesByTag(tagId) {
    return tagsService.getNotesByTag(tagId);
  },

  createTag(input) {
    return tagsService.create(input);
  },

  updateTag(id, input) {
    return tagsService.update(id, input);
  },

  deleteTag(id) {
    return tagsService.delete(id);
  },

  getProfile() {
    return profileService.get();
  },

  updateProfile(input) {
    return profileService.update(input);
  },

  login(input) {
    return authService.login(input);
  },

  logout() {
    return authService.logout();
  },
};
