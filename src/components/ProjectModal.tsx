import React, { useState } from 'react';
import {
  X,
  Folder,
  Plus,
  Trash2,
  FileText,
  Upload,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Project, ProjectFile } from '../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project;
  onSaveProject: (project: Project) => void;
  onDeleteProject?: (projectId: string) => void;
  onStartChatInProject: (projectId: string) => void;
}

const PROJECT_COLORS = [
  '#D97746', // Claude Terracotta
  '#2563EB', // Blue
  '#059669', // Emerald
  '#7C3AED', // Purple
  '#DB2777', // Pink
  '#D97706', // Amber
  '#4B5563', // Charcoal
];

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  project,
  onSaveProject,
  onDeleteProject,
  onStartChatInProject,
}) => {
  if (!isOpen) return null;

  const isEditing = Boolean(project?.id);
  const [name, setName] = useState(project?.name || '');
  const [description, setDescription] = useState(project?.description || '');
  const [color, setColor] = useState(project?.color || PROJECT_COLORS[0]);
  const [customInstructions, setCustomInstructions] = useState(
    project?.customInstructions || ''
  );
  const [files, setFiles] = useState<ProjectFile[]>(project?.files || []);
  const [activeTab, setActiveTab] = useState<'details' | 'knowledge'>('details');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files;
    if (!uploaded || uploaded.length === 0) return;

    const newFiles: ProjectFile[] = [];
    for (let i = 0; i < uploaded.length; i++) {
      const file = uploaded[i];
      const content = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string) || '');
        reader.readAsText(file);
      });

      newFiles.push({
        id: `file-${Date.now()}-${i}`,
        name: file.name,
        size: file.size,
        content,
        addedAt: Date.now(),
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const savedProject: Project = {
      id: project?.id || `proj-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      color,
      customInstructions: customInstructions.trim(),
      files,
      createdAt: project?.createdAt || Date.now(),
    };

    onSaveProject(savedProject);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#38332D] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="h-14 px-6 border-b border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
              style={{ backgroundColor: color }}
            >
              <Folder className="w-4 h-4" />
            </div>
            <h2 className="font-serif font-bold text-base text-[#1F1E1D] dark:text-[#FAF8F5]">
              {isEditing ? 'Project Settings' : 'Create New Project'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A847C] hover:bg-[#EFECE6] dark:hover:bg-[#282421]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-6 pt-2 border-b border-[#E8E4DF] dark:border-[#2C2825] gap-4 text-xs font-medium">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            Overview & Instructions
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`pb-2 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'knowledge'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            <span>Project Knowledge Base</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#EFECE6] dark:bg-[#282421] text-[10px]">
              {files.length}
            </span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeTab === 'details' ? (
            <div className="space-y-4 text-xs">
              {/* Project Name & Color */}
              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Project Name
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Website Redesign 2026"
                    className="flex-1 rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] px-3.5 py-2 text-sm text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                    required
                  />
                  {/* Color pickers */}
                  <div className="flex items-center gap-1 bg-[#EFECE6] dark:bg-[#282421] p-1.5 rounded-xl border border-[#E0DCD4] dark:border-[#332F2A]">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          color === c ? 'scale-115 ring-2 ring-white dark:ring-black' : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is the objective or scope of this project?"
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] px-3.5 py-2 text-sm text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                />
              </div>

              {/* Custom Instructions */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                    Project Instructions (Custom Persona)
                  </label>
                  <span className="text-[10px] text-[#8A847C]">
                    Applied to all chats in this project
                  </span>
                </div>
                <textarea
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g. Always write code in TypeScript with strict typing. Focus on production performance and provide artifacts for architecture diagrams..."
                  rows={4}
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] p-3 text-xs leading-relaxed text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                />
              </div>
            </div>
          ) : (
            /* KNOWLEDGE BASE TAB */
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#EFECE6]/60 dark:bg-[#25221F] border border-[#E0DCD4] dark:border-[#332F2A] flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#D97746] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                    Knowledge for VA AI
                  </div>
                  <p className="text-[#736D66] dark:text-[#9E978F] text-[11px] leading-relaxed">
                    Upload design specifications, documentation, code guidelines, or data schemas. VA AI will automatically consult these documents when answering in this project.
                  </p>
                </div>
              </div>

              {/* Upload trigger */}
              <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#E3DFD8] dark:border-[#38332D] hover:border-[#D97746] bg-white/50 dark:bg-[#151312]/50 cursor-pointer transition-colors text-center">
                <Upload className="w-6 h-6 text-[#8A847C] mb-2" />
                <span className="font-medium text-xs text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Click to upload documents or data files
                </span>
                <span className="text-[10px] text-[#8A847C] mt-1">
                  Supports .txt, .md, .json, .ts, .py, .csv
                </span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {/* Uploaded files list */}
              {files.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#8A847C] uppercase tracking-wider text-[10px]">
                    Project Files ({files.length})
                  </div>
                  <div className="space-y-1">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A]"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <FileText className="w-4 h-4 text-[#D97746] shrink-0" />
                          <div className="truncate">
                            <div className="font-medium text-[#1F1E1D] dark:text-white truncate">
                              {file.name}
                            </div>
                            <div className="text-[10px] text-[#8A847C]">
                              {Math.round(file.size / 1024)} KB
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveFile(file.id)}
                          className="p-1 rounded-md text-[#8A847C] hover:text-red-500 hover:bg-[#EFECE6] dark:hover:bg-[#282421]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="h-14 px-6 border-t border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0 bg-[#FAF8F5]/80 dark:bg-[#1C1A18]/80">
          <div>
            {isEditing && onDeleteProject && project && (
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(project.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Project</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-[#736D66] dark:text-[#9E978F] hover:text-[#1F1E1D]"
            >
              Cancel
            </button>

            {isEditing && project && (
              <button
                type="button"
                onClick={() => {
                  onStartChatInProject(project.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D97746] text-[#D97746] text-xs font-medium hover:bg-[#D97746]/10"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat in Project</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-1.5 rounded-xl bg-[#D97746] hover:bg-[#C35C2B] text-white text-xs font-medium shadow-xs"
            >
              Save Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
