import React, { useState, useEffect, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import './App.css';

interface Tab {
  id: string;
  fileName: string;
  filePath?: string;
  content: string;
  modified: boolean;
  cursorPosition: { line: number; column: number };
}

function App() {
  // Load tabs from localStorage on mount
  const [tabs, setTabs] = useState<Tab[]>(() => {
    try {
      const saved = localStorage.getItem('notepad-tabs');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.length > 0 ? parsed : [
          {
            id: '1',
            fileName: 'untitled-1',
            content: '',
            modified: false,
            cursorPosition: { line: 1, column: 1 },
          },
        ];
      }
    } catch (error) {
      console.error('Failed to load tabs from localStorage:', error);
    }
    return [
      {
        id: '1',
        fileName: 'untitled-1',
        content: '',
        modified: false,
        cursorPosition: { line: 1, column: 1 },
      },
    ];
  });
  const [activeTabId, setActiveTabId] = useState(() => {
    try {
      return localStorage.getItem('notepad-active-tab') || '1';
    } catch {
      return '1';
    }
  });
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [recoveryNotification, setRecoveryNotification] = useState(false);

  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  // Check for recovery on mount
  useEffect(() => {
    const lastSave = localStorage.getItem('notepad-last-save');
    if (lastSave && tabs.some(tab => tab.content && !tab.filePath)) {
      setRecoveryNotification(true);
      setTimeout(() => setRecoveryNotification(false), 5000);
    }
  }, []);

  // Get language extension based on file name
  const getLanguageExtension = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
        return javascript({ jsx: true, typescript: ext.includes('ts') });
      case 'py':
        return python();
      case 'html':
        return html();
      case 'css':
        return css();
      case 'json':
        return json();
      case 'md':
        return markdown();
      default:
        return [];
    }
  };

  // New file
  const createNewFile = useCallback(() => {
    const newId = Date.now().toString();
    const untitledCount = tabs.filter((t) => t.fileName.startsWith('untitled')).length;
    setTabs([
      ...tabs,
      {
        id: newId,
        fileName: `untitled-${untitledCount + 1}`,
        content: '',
        modified: false,
        cursorPosition: { line: 1, column: 1 },
      },
    ]);
    setActiveTabId(newId);
  }, [tabs]);

  // Open file
  const openFile = useCallback(async () => {
    const result = await window.electron.openFileDialog();
    if (result) {
      const existingTab = tabs.find((t) => t.filePath === result.filePath);
      if (existingTab) {
        setActiveTabId(existingTab.id);
        return;
      }

      const newId = Date.now().toString();
      setTabs([
        ...tabs,
        {
          id: newId,
          fileName: result.fileName,
          filePath: result.filePath,
          content: result.content,
          modified: false,
          cursorPosition: { line: 1, column: 1 },
        },
      ]);
      setActiveTabId(newId);
    }
  }, [tabs]);

  // Save file
  const saveFile = useCallback(async () => {
    if (!activeTab) return;

    let filePath = activeTab.filePath;
    if (!filePath) {
      filePath = await window.electron.saveFileDialog(activeTab.fileName);
      if (!filePath) return;
    }

    const result = await window.electron.saveFile(filePath, activeTab.content);
    if (result.success) {
      setTabs(
        tabs.map((tab) =>
          tab.id === activeTabId
            ? {
                ...tab,
                filePath,
                fileName: filePath!.split('/').pop() || tab.fileName,
                modified: false,
              }
            : tab
        )
      );
    }
  }, [activeTab, activeTabId, tabs]);

  // Save file as
  const saveFileAs = useCallback(async () => {
    if (!activeTab) return;

    const filePath = await window.electron.saveFileDialog(activeTab.fileName);
    if (!filePath) return;

    const result = await window.electron.saveFile(filePath, activeTab.content);
    if (result.success) {
      setTabs(
        tabs.map((tab) =>
          tab.id === activeTabId
            ? {
                ...tab,
                filePath,
                fileName: filePath.split('/').pop() || tab.fileName,
                modified: false,
              }
            : tab
        )
      );
    }
  }, [activeTab, activeTabId, tabs]);

  // Close tab
  const closeTab = useCallback(
    (tabId: string) => {
      if (tabs.length === 1) {
        // Don't close the last tab, just reset it
        setTabs([
          {
            id: Date.now().toString(),
            fileName: 'untitled-1',
            content: '',
            modified: false,
            cursorPosition: { line: 1, column: 1 },
          },
        ]);
        setActiveTabId(tabs[0].id);
        return;
      }

      const tabIndex = tabs.findIndex((t) => t.id === tabId);
      const newTabs = tabs.filter((t) => t.id !== tabId);
      setTabs(newTabs);

      if (tabId === activeTabId) {
        const newActiveTab = newTabs[tabIndex] || newTabs[tabIndex - 1];
        setActiveTabId(newActiveTab.id);
      }
    },
    [tabs, activeTabId]
  );

  // Handle content change
  const handleContentChange = useCallback(
    (value: string) => {
      setTabs(
        tabs.map((tab) =>
          tab.id === activeTabId
            ? { ...tab, content: value, modified: tab.filePath ? value !== tab.content : false }
            : tab
        )
      );
    },
    [tabs, activeTabId]
  );

  // Auto-save tabs to localStorage
  useEffect(() => {
    const timer = setInterval(() => {
      try {
        localStorage.setItem('notepad-tabs', JSON.stringify(tabs));
        localStorage.setItem('notepad-active-tab', activeTabId);
        localStorage.setItem('notepad-last-save', new Date().toISOString());
        
        // Backup unsaved changes
        tabs.forEach(async (tab) => {
          if (tab.content && !tab.filePath) {
            await window.electron.saveBackup(tab.id, tab.fileName, tab.content);
          }
        });
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    }, 2000); // Auto-save every 2 seconds

    return () => clearInterval(timer);
  }, [tabs, activeTabId]);

  // Save recent files
  useEffect(() => {
    tabs.forEach((tab) => {
      if (tab.filePath) {
        window.electron.addRecentFile(tab.filePath);
      }
    });
  }, [tabs]);

  // Set up menu listeners
  useEffect(() => {
    window.electron.onMenuNewFile(createNewFile);
    window.electron.onMenuOpenFile(openFile);
    window.electron.onMenuSaveFile(saveFile);
    window.electron.onMenuSaveAsFile(saveFileAs);
    window.electron.onMenuCloseTab(() => closeTab(activeTabId));
    window.electron.onMenuFind(() => setSearchVisible(true));
    window.electron.onMenuReplace(() => setSearchVisible(true));
    
    // Handle recent file opening
    window.electron.onOpenRecentFile((data) => {
      const existingTab = tabs.find((t) => t.filePath === data.filePath);
      if (existingTab) {
        setActiveTabId(existingTab.id);
        return;
      }

      const newId = Date.now().toString();
      setTabs([
        ...tabs,
        {
          id: newId,
          fileName: data.fileName,
          filePath: data.filePath,
          content: data.content,
          modified: false,
          cursorPosition: { line: 1, column: 1 },
        },
      ]);
      setActiveTabId(newId);
    });
  }, [createNewFile, openFile, saveFile, saveFileAs, closeTab, activeTabId, tabs]);

  return (
    <div className="app-container">
      {recoveryNotification && (
        <div className="recovery-notification">
          ✓ Unsaved drafts recovered from last session (auto-saved every 2 seconds)
        </div>
      )}
      <div className="tabs-container">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`tab ${tab.id === activeTabId ? 'active' : ''}`}
            onClick={() => setActiveTabId(tab.id)}
          >
            {tab.modified && <span className="tab-modified">●</span>}
            <span className="tab-title">{tab.fileName}</span>
            <span className="tab-close" onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}>
              ×
            </span>
          </div>
        ))}
        <div className="new-tab-button" onClick={createNewFile}>
          +
        </div>
      </div>

      <div className="editor-container">
        {activeTab && (
          <CodeMirror
            value={activeTab.content}
            height="100%"
            theme={oneDark}
            extensions={[getLanguageExtension(activeTab.fileName)]}
            onChange={handleContentChange}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightSpecialChars: true,
              foldGutter: true,
              drawSelection: true,
              dropCursor: true,
              allowMultipleSelections: true,
              indentOnInput: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: true,
              rectangularSelection: true,
              crosshairCursor: true,
              highlightActiveLine: true,
              highlightSelectionMatches: true,
              closeBracketsKeymap: true,
              searchKeymap: true,
              foldKeymap: true,
              completionKeymap: true,
              lintKeymap: true,
            }}
          />
        )}

        {searchVisible && (
          <div className="search-panel">
            <span className="search-close" onClick={() => setSearchVisible(false)}>
              ×
            </span>
            <div>
              <input
                type="text"
                placeholder="Find"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <input
                type="text"
                placeholder="Replace"
                value={replaceTerm}
                onChange={(e) => setReplaceTerm(e.target.value)}
              />
              <div className="search-buttons">
                <button>Find Next</button>
                <button>Replace</button>
                <button>Replace All</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="status-bar">
        <div className="status-left">
          <span>{activeTab?.fileName}</span>
          {activeTab?.filePath && <span>{activeTab.filePath}</span>}
        </div>
        <div className="status-right">
          <span>
            Ln {activeTab?.cursorPosition.line}, Col {activeTab?.cursorPosition.column}
          </span>
          <span>{activeTab?.content.length || 0} characters</span>
        </div>
      </div>
    </div>
  );
}

export default App;
