import React, { useState } from 'react';
import {
  X,
  Sliders,
  User,
  Sparkles,
  Database,
  Download,
  Upload,
  Trash2,
  Check,
  Brain,
  Code2,
} from 'lucide-react';
import { UserSettings } from '../types';
import { MODELS } from '../utils/constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (settings: UserSettings) => void;
  onExportAllData: () => void;
  onImportData: (data: any) => void;
  onClearAllChats: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onExportAllData,
  onImportData,
  onClearAllChats,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'general' | 'persona' | 'models' | 'data'>('general');
  const [formData, setFormData] = useState<UserSettings>({ ...settings });
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const handleSave = () => {
    onSaveSettings(formData);
    onClose();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        onImportData(parsed);
        setImportFeedback('Conversations imported successfully!');
        setTimeout(() => setImportFeedback(null), 3000);
      } catch (err) {
        setImportFeedback('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#38332D] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="h-14 px-6 border-b border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#D97746]" />
            <h2 className="font-serif font-bold text-base text-[#1F1E1D] dark:text-[#FAF8F5]">
              VA AI Settings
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
            onClick={() => setActiveTab('general')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'general'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            General
          </button>
          <button
            onClick={() => setActiveTab('persona')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'persona'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            Custom Instructions
          </button>
          <button
            onClick={() => setActiveTab('models')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'models'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            Model & Artifacts
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'data'
                ? 'border-[#D97746] text-[#D97746]'
                : 'border-transparent text-[#736D66] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
            }`}
          >
            Data & Export
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.userName}
                  onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] px-3.5 py-2 text-sm text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.userEmail}
                  onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] px-3.5 py-2 text-sm text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['light', 'dark', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, theme: t })}
                      className={`py-2 px-3 rounded-xl border text-center font-medium capitalize transition-all ${
                        formData.theme === t
                          ? 'border-[#D97746] bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859]'
                          : 'border-[#E3DFD8] dark:border-[#332F2A] text-[#736D66] hover:bg-[#EFECE6] dark:hover:bg-[#25221F]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'persona' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#EFECE6]/60 dark:bg-[#25221F] border border-[#E0DCD4] dark:border-[#332F2A] space-y-1">
                <div className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D97746]" />
                  <span>Custom Persona Instructions</span>
                </div>
                <p className="text-[#736D66] dark:text-[#9E978F] text-[11px] leading-relaxed">
                  These instructions are automatically appended to all conversations, shaping how VA AI thinks, formats code, and responds.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  What would you like VA AI to know about you and how it should respond?
                </label>
                <textarea
                  value={formData.customInstructions}
                  onChange={(e) => setFormData({ ...formData, customInstructions: e.target.value })}
                  rows={6}
                  placeholder="e.g. I am a senior full-stack engineer. Always provide modular TypeScript code, avoid unnecessary explanations for trivial parts, and create interactive HTML/SVG artifacts whenever discussing frontend or visual designs."
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] p-3 text-xs leading-relaxed text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                />
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Default Model
                </label>
                <select
                  value={formData.defaultModel}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultModel: e.target.value as any })
                  }
                  className="w-full rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] px-3.5 py-2 text-xs text-[#1F1E1D] dark:text-white outline-none focus:border-[#D97746]"
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.badge})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E3DFD8] dark:border-[#332F2A] bg-white/60 dark:bg-[#151312]/60 flex items-center justify-between">
                <div className="space-y-0.5 pr-4">
                  <div className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5] flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-[#D97746]" />
                    <span>Enable Extended Thinking by Default</span>
                  </div>
                  <div className="text-[11px] text-[#736D66] dark:text-[#9E978F]">
                    Allows VA 3.7 Sonnet to explore deeper reasoning chains before responding.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.enableThinkingDefault}
                  onChange={(e) =>
                    setFormData({ ...formData, enableThinkingDefault: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#D97746]"
                />
              </div>

              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
                <div className="space-y-0.5 pr-4">
                  <div className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Strict Command Obedience (Zero Autonomous Decisions)</span>
                  </div>
                  <div className="text-[11px] text-[#736D66] dark:text-[#9E978F]">
                    Enforces that VA AI never makes decisions on its own or deviates from your exact instructions.
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  Enforced
                </span>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Backup & Transfer Conversations
                </div>
                <p className="text-[11px] text-[#736D66] dark:text-[#9E978F]">
                  Download a complete JSON snapshot of all your conversations and artifacts, or restore an existing backup.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onExportAllData}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EFECE6] dark:bg-[#282421] text-[#1F1E1D] dark:text-[#FAF8F5] hover:bg-[#E5E1D9] font-medium"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export JSON Backup</span>
                  </button>

                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EFECE6] dark:bg-[#282421] text-[#1F1E1D] dark:text-[#FAF8F5] hover:bg-[#E5E1D9] font-medium cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Import JSON Backup</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>
                {importFeedback && (
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 pt-1 font-medium">
                    {importFeedback}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E8E4DF] dark:border-[#2C2825] space-y-2">
                <div className="font-semibold text-red-600 dark:text-red-400">
                  Danger Zone
                </div>
                <p className="text-[11px] text-[#736D66] dark:text-[#9E978F]">
                  Permanently wipe all conversation history and restore default state.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete all chats? This cannot be undone.')) {
                      onClearAllChats();
                      onClose();
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Chat History</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="h-14 px-6 border-t border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-end gap-2 shrink-0 bg-[#FAF8F5]/80 dark:bg-[#1C1A18]/80">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-[#736D66] dark:text-[#9E978F] hover:text-[#1F1E1D]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl bg-[#D97746] hover:bg-[#C35C2B] text-white text-xs font-medium shadow-xs"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
