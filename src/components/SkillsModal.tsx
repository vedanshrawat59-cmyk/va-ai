import React, { useState } from 'react';
import {
  X,
  Zap,
  Check,
  Sparkles,
  Blocks,
  Brain,
  Code2,
  Globe,
  BarChart3,
  Workflow,
  Palette,
  ScanEye,
  Mic,
  FolderKanban,
  Feather,
  ArrowRight,
  Terminal,
} from 'lucide-react';
import { ALL_CLAUDE_SKILLS, ClaudeSkill } from '../utils/claudeSkills';

interface SkillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSkillPrompt: (prompt: string) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Blocks,
  Brain,
  Code2,
  Globe,
  BarChart3,
  Workflow,
  Palette,
  ScanEye,
  Mic,
  FolderKanban,
  Sparkles,
  Feather,
};

export const SkillsModal: React.FC<SkillsModalProps> = ({
  isOpen,
  onClose,
  onSelectSkillPrompt,
}) => {
  if (!isOpen) return null;

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSkills, setActiveSkills] = useState<Record<string, boolean>>(() =>
    ALL_CLAUDE_SKILLS.reduce((acc, skill) => ({ ...acc, [skill.id]: true }), {})
  );

  const toggleSkill = (id: string) => {
    setActiveSkills((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = [
    { id: 'all', label: 'All Claude Skills (12)' },
    { id: 'engineering', label: 'Engineering & Code' },
    { id: 'reasoning', label: 'Deep Reasoning' },
    { id: 'creative', label: 'Design & Creative' },
    { id: 'research', label: 'Web & Research' },
    { id: 'multimodal', label: 'Vision & Audio' },
  ];

  const filteredSkills = ALL_CLAUDE_SKILLS.filter((skill) =>
    selectedCategory === 'all' ? true : skill.category === selectedCategory
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#38332D] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="h-16 px-6 border-b border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0 bg-[#FAF8F5]/90 dark:bg-[#1C1A18]/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D97746] to-amber-600 text-white flex items-center justify-center shadow-md shadow-[#D97746]/20">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-bold text-base text-[#1F1E1D] dark:text-[#FAF8F5]">
                  Claude Ultra Skills & Command Hub
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
                  All 12 Active • Free
                </span>
              </div>
              <p className="text-xs text-[#736D66] dark:text-[#9E978F]">
                Unbounded execution of every official and community Claude skill. Strictly follows every command.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A847C] hover:bg-[#EFECE6] dark:hover:bg-[#282421]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 px-6 py-2.5 border-b border-[#E8E4DF] dark:border-[#2C2825] overflow-x-auto text-xs font-medium">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#1F1E1D] dark:bg-white text-white dark:text-[#1F1E1D] shadow-xs'
                  : 'bg-[#EFECE6] dark:bg-[#282421] text-[#736D66] dark:text-[#9E978F] hover:text-[#1F1E1D] dark:hover:text-[#FAF8F5]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSkills.map((skill) => {
              const Icon = ICON_MAP[skill.icon] || Sparkles;
              const isEnabled = activeSkills[skill.id] ?? true;

              return (
                <div
                  key={skill.id}
                  className="p-4 rounded-2xl border border-[#E3DFD8] dark:border-[#332F2A] bg-white/70 dark:bg-[#1E1B18]/70 hover:border-[#D97746] dark:hover:border-[#D97746] transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    {/* Top Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#EFECE6] dark:bg-[#282421] text-[#736D66] dark:text-[#9E978F] font-semibold">
                          {skill.badge}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleSkill(skill.id)}
                        className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium transition-colors ${
                          isEnabled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-gray-200 dark:bg-gray-800 text-gray-500'
                        }`}
                      >
                        {isEnabled ? <Check className="w-3 h-3" /> : null}
                        <span>{isEnabled ? 'Enabled' : 'Paused'}</span>
                      </button>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="font-serif font-bold text-sm text-[#1F1E1D] dark:text-[#FAF8F5] group-hover:text-[#D97746] transition-colors">
                        {skill.name}
                      </h3>
                      <p className="text-xs text-[#736D66] dark:text-[#9E978F] mt-1 leading-relaxed">
                        {skill.description}
                      </p>
                    </div>

                    {/* Capabilities bullets */}
                    <ul className="space-y-0.5 pt-1 text-[11px] text-[#5A554E] dark:text-[#A8A199]">
                      {skill.capabilities.slice(0, 2).map((cap, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-[#D97746]"></span>
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Command Launcher Button */}
                  <div className="pt-3 mt-3 border-t border-[#EFECE6] dark:border-[#2C2723] flex items-center justify-between">
                    <span className="text-[10px] text-[#8A847C] font-mono">
                      Strict Command Execution
                    </span>
                    <button
                      onClick={() => {
                        onSelectSkillPrompt(skill.samplePrompt);
                        onClose();
                      }}
                      className="flex items-center gap-1 text-xs font-semibold text-[#D97746] hover:text-[#C35C2B] transition-colors"
                    >
                      <span>Command This Skill</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="h-14 px-6 border-t border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0 bg-[#FAF8F5]/90 dark:bg-[#1C1A18]/90 text-xs text-[#736D66]">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-[#D97746]" />
            <span>Type <kbd className="px-1 py-0.5 rounded bg-[#EFECE6] dark:bg-[#2B2723] font-mono text-[10px]">/</kbd> in the prompt to trigger slash commands</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#D97746] hover:bg-[#C35C2B] text-white font-medium shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
