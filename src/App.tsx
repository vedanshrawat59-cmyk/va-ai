import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Code2,
  Cpu,
  Palette,
  Compass,
  ArrowRight,
  Brain,
  Layers,
} from 'lucide-react';
import {
  Chat,
  Message,
  ModelId,
  Project,
  UserSettings,
  Artifact,
  Attachment,
} from './types';
import {
  loadChats,
  saveChats,
  loadProjects,
  saveProjects,
  loadSettings,
  saveSettings,
  getActiveChatId,
  setActiveChatId,
} from './utils/storage';
import { parseArtifactsFromContent } from './utils/artifactParser';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MessageItem } from './components/MessageItem';
import { PromptInput } from './components/PromptInput';
import { ArtifactPanel } from './components/ArtifactPanel';
import { ProjectModal } from './components/ProjectModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import { SearchModal } from './components/SearchModal';
import { SkillsModal } from './components/SkillsModal';

const PROMPT_STARTERS = [
  {
    icon: Code2,
    tag: 'Interactive Code',
    title: 'Interactive Kanban Board',
    prompt:
      'Build a complete, responsive interactive Kanban board web application with columns for To Do, In Progress, and Done. Include drag-and-drop or card move buttons, color-coded priority tags, and a task creation form. Create it as an interactive HTML artifact.',
  },
  {
    icon: Palette,
    tag: 'Vector Art',
    title: 'Animated SVG Clockwork',
    prompt:
      'Create a stunning, intricate animated SVG vector graphic of a golden clockwork mechanism with interlocking rotating gears, tick marks, and luminous details. Package it inside an SVG artifact.',
  },
  {
    icon: Cpu,
    tag: 'Deep Reasoning',
    title: 'Event-Driven vs Monolith Architecture',
    prompt:
      'Perform a deep architectural analysis comparing Event-Driven Microservices against a Modular Monolith for a high-volume financial transactions platform. Include concrete trade-offs, failure modes, and an architecture diagram artifact.',
  },
  {
    icon: Compass,
    tag: 'Simulation',
    title: 'Solar System Gravity Simulator',
    prompt:
      'Create a physics-based 2D celestial orbital simulator in HTML5 Canvas. Users should be able to launch planets with velocities, see gravitational orbits traced, and adjust speed. Provide it as an interactive artifact.',
  },
];

export default function App() {
  const [chats, setChats] = useState<Chat[]>(() => loadChats());
  const [activeChatIdState, setActiveChatIdState] = useState<string>(() => getActiveChatId());
  const [projects, setProjects] = useState<Project[]>(() => loadProjects());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);

  const [selectedModel, setSelectedModel] = useState<ModelId>(settings.defaultModel || 'va-3.7-sonnet');
  const [enableThinking, setEnableThinking] = useState(settings.enableThinkingDefault ?? true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  // Modals state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [skillsModalOpen, setSkillsModalOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync theme with document element
  useEffect(() => {
    const isDark =
      settings.theme === 'dark' ||
      (settings.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist chats and projects whenever they update
  useEffect(() => {
    saveChats(chats);
  }, [chats]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Check health and API key status on mount
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.hasApiKey === 'boolean') {
          setHasApiKey(data.hasApiKey);
        }
      })
      .catch(() => {});
  }, []);

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ensure active chat exists
  const activeChat = chats.find((c) => c.id === activeChatIdState) || chats[0];

  const handleSelectChat = (chatId: string) => {
    setActiveChatIdState(chatId);
    setActiveChatId(chatId);
    const targetChat = chats.find((c) => c.id === chatId);
    if (targetChat) {
      setSelectedModel(targetChat.model);
      // If target chat has artifacts, set the latest artifact
      const allArtifacts = targetChat.messages.flatMap((m) => m.artifacts || []);
      if (allArtifacts.length > 0) {
        setActiveArtifact(allArtifacts[allArtifacts.length - 1]);
      } else {
        setActiveArtifact(null);
      }
    }
  };

  const handleNewChat = (modelId?: ModelId, projId?: string) => {
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      title: 'New Conversation',
      messages: [],
      model: modelId || selectedModel,
      projectId: projId ?? activeProjectId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatIdState(newChat.id);
    setActiveChatId(newChat.id);
    setActiveArtifact(null);
  };

  const handleDeleteChat = (chatId: string) => {
    setChats((prev) => {
      const remaining = prev.filter((c) => c.id !== chatId);
      if (remaining.length === 0) {
        const fresh: Chat = {
          id: `chat-${Date.now()}`,
          title: 'New Conversation',
          messages: [],
          model: selectedModel,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setActiveChatIdState(fresh.id);
        setActiveChatId(fresh.id);
        return [fresh];
      }
      if (activeChatIdState === chatId) {
        setActiveChatIdState(remaining[0].id);
        setActiveChatId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleRenameChat = (chatId: string, newTitle: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, title: newTitle } : c))
    );
  };

  const handleTogglePinChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages, isStreaming]);

  // Main Send Message & Streaming Handler
  const handleSendMessage = async (
    textContent: string,
    attachments: Attachment[] = [],
    webSearch: boolean = false,
    unlimitedCode: boolean = true
  ) => {
    if (!textContent.trim() && attachments.length === 0) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: textContent,
      attachments,
      timestamp: Date.now(),
    };

    const assistantMessageId = `msg-${Date.now()}-assistant`;
    const initialAssistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      thought: '',
      model: selectedModel,
      timestamp: Date.now(),
      artifacts: [],
      sources: [],
    };

    // Update chat with user message and placeholder assistant message
    const updatedMessages = [...activeChat.messages, userMessage, initialAssistantMessage];

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: updatedMessages,
              updatedAt: Date.now(),
            }
          : c
      )
    );

    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    const startTime = Date.now();
    let accumulatedContent = '';
    let accumulatedThought = '';
    let foundArtifacts: Artifact[] = [];
    let foundSources: Array<{ title: string; uri: string }> = [];

    // Retrieve project context if chat belongs to a project
    const project = projects.find((p) => p.id === activeChat.projectId);
    let projectContext = '';
    if (project) {
      projectContext = `Project: ${project.name}\n${project.customInstructions || ''}\n`;
      if (project.files && project.files.length > 0) {
        projectContext += `Knowledge Files:\n` + project.files.map((f) => `--- ${f.name} ---\n${f.content}\n`).join('\n');
      }
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          messages: [...activeChat.messages, userMessage],
          model: selectedModel,
          enableThinking,
          webSearch,
          unlimitedCode,
          customInstructions: settings.customInstructions,
          projectContext,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const payload = JSON.parse(line.replace('data: ', ''));
                if (payload.type === 'thought') {
                  accumulatedThought += payload.text;
                } else if (payload.type === 'sources') {
                  foundSources = [...foundSources, ...payload.sources];
                } else if (payload.type === 'chunk') {
                  accumulatedContent += payload.text;

                  // Parse artifacts dynamically during stream
                  const parsed = parseArtifactsFromContent(
                    accumulatedContent,
                    foundArtifacts
                  );
                  foundArtifacts = parsed.artifacts;

                  if (parsed.activeArtifact && settings.autoOpenArtifacts) {
                    setActiveArtifact(parsed.activeArtifact);
                  }
                } else if (payload.type === 'error') {
                  accumulatedContent += `\n\n*Error: ${payload.error}*`;
                }
              } catch (e) {
                // Ignore parse errors on partial chunks
              }

              // Update the assistant message in chat state
              const duration = Math.round((Date.now() - startTime) / 1000);
              setChats((prev) =>
                prev.map((c) =>
                  c.id === activeChat.id
                    ? {
                        ...c,
                        messages: c.messages.map((m) =>
                          m.id === assistantMessageId
                            ? {
                                ...m,
                                content: accumulatedContent,
                                thought: accumulatedThought,
                                thoughtDurationSeconds: duration,
                                artifacts: foundArtifacts,
                                sources: foundSources,
                              }
                            : m
                        ),
                      }
                    : c
                )
              );
            }
          }
        }
      }

      // Title generation for first user message in conversation
      if (activeChat.messages.length === 0) {
        fetch('/api/chat/title', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: textContent }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.title) {
              handleRenameChat(activeChat.id, data.title);
            }
          })
          .catch(() => {});
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        const errorText = `\n\n*(Unable to complete request: ${err.message || 'Network error'})*`;
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChat.id
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          content: (m.content || '') + errorText,
                        }
                      : m
                  ),
                }
              : c
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleRetry = () => {
    const msgs = activeChat.messages;
    if (msgs.length < 2) return;
    // Find last user message
    let lastUserIndex = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') {
        lastUserIndex = i;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const userMsg = msgs[lastUserIndex];
    // Truncate messages to before this turn
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.slice(0, lastUserIndex),
            }
          : c
      )
    );
    handleSendMessage(userMsg.content, userMsg.attachments);
  };

  const handleEditMessage = (messageId: string, newContent: string) => {
    const index = activeChat.messages.findIndex((m) => m.id === messageId);
    if (index === -1) return;

    const atts = activeChat.messages[index].attachments || [];
    // Truncate to before this message
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.slice(0, index),
            }
          : c
      )
    );
    handleSendMessage(newContent, atts);
  };

  const activeProject = projects.find((p) => p.id === activeChat.projectId);
  const allChatArtifacts = activeChat.messages.flatMap((m) => m.artifacts || []);

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF8F5] dark:bg-[#181614] text-[#1F1E1D] dark:text-[#E8E6E3] font-sans antialiased">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        chats={chats}
        activeChatId={activeChat.id}
        onSelectChat={handleSelectChat}
        onNewChat={() => handleNewChat()}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        onTogglePinChat={handleTogglePinChat}
        onExportChat={(chat) => {
          const blob = new Blob(
            [JSON.stringify(chat, null, 2)],
            { type: 'application/json' }
          );
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${chat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={(projId) => setActiveProjectId(projId)}
        onOpenCreateProject={() => {
          setEditingProject(undefined);
          setProjectModalOpen(true);
        }}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenSearch={() => setSearchModalOpen(true)}
        settings={settings}
      />

      {/* Main Chat & Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          selectedModel={selectedModel}
          onSelectModel={(model) => setSelectedModel(model)}
          onNewChat={() => handleNewChat()}
          onOpenShare={() => setShareModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onOpenSkills={() => setSkillsModalOpen(true)}
          activeProject={activeProject}
          onOpenProject={(proj) => {
            setEditingProject(proj);
            setProjectModalOpen(true);
          }}
          theme={settings.theme}
          onToggleTheme={() =>
            setSettings((s) => ({
              ...s,
              theme: s.theme === 'dark' ? 'light' : 'dark',
            }))
          }
          hasApiKey={hasApiKey}
        />

        {/* Scrollable Conversation Stream */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          {activeChat.messages.length === 0 ? (
            /* Claude AI Zero-State Home Screen */
            <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto px-4 py-8 text-center my-auto">
              {/* Serene Brand Emblem */}
              <div className="w-14 h-14 rounded-2xl bg-[#D97746] text-white flex items-center justify-center shadow-lg shadow-[#D97746]/20 mb-6">
                <svg className="w-8 h-8 fill-current" viewBox="0 0 32 32">
                  <path d="M16 2a2 2 0 0 1 2 2v8.586l6.071-6.072a2 2 0 1 1 2.828 2.828L20.828 15.414H29.5a2 2 0 1 1 0 4h-8.672l6.072 6.071a2 2 0 1 1-2.828 2.828L18 22.242V30a2 2 0 1 1-4 0v-7.758l-6.071 6.072a2 2 0 1 1-2.828-2.828L11.172 19.414H2.5a2 2 0 1 1 0-4h8.672L5.1 9.342a2 2 0 1 1 2.828-2.828L14 12.586V4a2 2 0 0 1 2-2z" />
                </svg>
              </div>

              <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#1F1E1D] dark:text-[#FAF8F5] tracking-tight mb-2">
                {getGreetingTime()}, {settings.userName.split(' ')[0] || 'there'}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold font-mono">
                  <Sparkles className="w-3 h-3" />
                  Ultra Unbounded • 100% Free
                </span>
                <span className="text-xs text-[#8A847C] hidden sm:inline">• Extended Thinking • Live Web • Artifacts</span>
              </div>
              <p className="text-[#736D66] dark:text-[#9E978F] text-sm max-w-lg mb-8 leading-relaxed">
                Build full applications, play arcade games, solve deep STEM proofs, and search the live web with zero restrictions.
              </p>

              {/* Prompt Starters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left mb-6">
                {PROMPT_STARTERS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(item.prompt)}
                      className="p-4 rounded-2xl border border-[#E3DFD8] dark:border-[#332F2A] bg-white/70 dark:bg-[#1E1B18]/70 hover:border-[#D97746] dark:hover:border-[#D97746] hover:shadow-md transition-all text-left group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#D97746] font-semibold">
                          {item.tag}
                        </span>
                        <Icon className="w-4 h-4 text-[#8A847C] group-hover:text-[#D97746] transition-colors" />
                      </div>
                      <h3 className="font-serif font-semibold text-sm text-[#1F1E1D] dark:text-[#FAF8F5] mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#736D66] dark:text-[#888177] line-clamp-2 leading-relaxed">
                        {item.prompt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Active Message History */
            <div className="flex-1 py-4 space-y-2">
              {activeChat.messages.map((msg, index) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  isLastAssistant={
                    index === activeChat.messages.length - 1 &&
                    msg.role === 'assistant'
                  }
                  onRetry={handleRetry}
                  onEdit={handleEditMessage}
                  onOpenArtifact={(art) => setActiveArtifact(art)}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Floating Prompt Input */}
          <div className="sticky bottom-0 bg-gradient-to-t from-[#FAF8F5] dark:from-[#181614] via-[#FAF8F5]/90 dark:via-[#181614]/90 to-transparent pt-4">
            <PromptInput
              onSendMessage={handleSendMessage}
              isStreaming={isStreaming}
              onStopStreaming={handleStopStreaming}
              selectedModel={selectedModel}
              onSelectModel={(model) => setSelectedModel(model)}
              enableThinking={enableThinking}
              onToggleThinking={() => setEnableThinking(!enableThinking)}
              onOpenSkills={() => setSkillsModalOpen(true)}
              placeholder={
                activeChat.messages.length === 0
                  ? 'How can VA help you today?'
                  : 'Reply to VA...'
              }
            />
          </div>
        </div>
      </div>

      {/* Artifacts Side Panel (Claude Artifacts) */}
      {activeArtifact && (
        <ArtifactPanel
          artifact={activeArtifact}
          allArtifacts={allChatArtifacts}
          onSelectArtifact={(art) => setActiveArtifact(art)}
          onClose={() => setActiveArtifact(null)}
        />
      )}

      {/* Modals */}
      <ProjectModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        project={editingProject}
        onSaveProject={(saved) => {
          setProjects((prev) => {
            const idx = prev.findIndex((p) => p.id === saved.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = saved;
              return updated;
            }
            return [saved, ...prev];
          });
        }}
        onDeleteProject={(projId) => {
          setProjects((prev) => prev.filter((p) => p.id !== projId));
          if (activeProjectId === projId) setActiveProjectId(undefined);
        }}
        onStartChatInProject={(projId) => {
          handleNewChat(undefined, projId);
        }}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={settings}
        onSaveSettings={(saved) => setSettings(saved)}
        onExportAllData={() => {
          const exportData = { chats, projects, settings, exportedAt: Date.now() };
          const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `va-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onImportData={(data) => {
          if (Array.isArray(data.chats)) setChats(data.chats);
          if (Array.isArray(data.projects)) setProjects(data.projects);
          if (data.settings) setSettings(data.settings);
        }}
        onClearAllChats={() => {
          const fresh: Chat = {
            id: `chat-${Date.now()}`,
            title: 'New Conversation',
            messages: [],
            model: selectedModel,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          setChats([fresh]);
          setActiveChatIdState(fresh.id);
          setActiveChatId(fresh.id);
          setActiveArtifact(null);
        }}
      />

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        chat={activeChat}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        chats={chats}
        onSelectChat={handleSelectChat}
      />

      <SkillsModal
        isOpen={skillsModalOpen}
        onClose={() => setSkillsModalOpen(false)}
        onSelectSkillPrompt={(prompt) => handleSendMessage(prompt, [], false, true)}
      />
    </div>
  );
}
