# Notepad Pro - Architecture

This doc explains how everything fits together under the hood. If you're curious about the technical decisions or want to contribute, this is for you.

## What's Inside

- [The Big Picture](#the-big-picture)
- [How It Works](#how-it-works)
- [Key Components](#key-components)
- [Data Flow](#data-flow)
- [Persistence](#persistence)
- [IPC Communication](#ipc-communication)
- [Security](#security)
- [Performance](#performance)
- [Why I Built It This Way](#design-decisions)

## The Big Picture

Notepad Pro uses Electron, which means it's basically a web app running in its own browser. Three main pieces:

- **Main Process** (Node.js) - Talks to the operating system, handles files
- **Renderer Process** (React) - The UI you see and interact with
- **Preload Script** - The secure bridge between the two

### Tech Stack

- Electron 28 - Desktop framework
- React 18 - UI
- TypeScript 5 - Everything is typed
- CodeMirror 6 - The actual text editor
- Vite 5 - Build tool (super fast)

## Architecture Diagrams

### System Architecture

```mermaid
graph TB
    subgraph "Operating System"
        FS[File System]
        OS_API[OS APIs]
    end

    subgraph "Electron Main Process"
        MAIN[main.ts]
        WINDOW[BrowserWindow]
        MENU[Menu Manager]
        IPC_MAIN[IPC Main Handlers]
        FILE_OPS[File Operations]
        BACKUP_MGR[Backup Manager]
        RECENT_MGR[Recent Files Manager]
    end

    subgraph "Preload Script"
        PRELOAD[preload.ts]
        CONTEXT_BRIDGE[Context Bridge]
    end

    subgraph "Renderer Process"
        subgraph "React Application"
            APP[App.tsx]
            STATE[React State]
            HOOKS[React Hooks]
        end
        
        subgraph "UI Components"
            EDITOR[CodeMirror Editor]
            TABS[Tab Manager]
            SEARCH[Search Panel]
            STATUS[Status Bar]
        end
        
        subgraph "Browser Storage"
            LOCALSTORAGE[LocalStorage]
        end
    end

    FS --> FILE_OPS
    OS_API --> MAIN
    
    MAIN --> WINDOW
    MAIN --> MENU
    MAIN --> IPC_MAIN
    IPC_MAIN --> FILE_OPS
    IPC_MAIN --> BACKUP_MGR
    IPC_MAIN --> RECENT_MGR
    
    FILE_OPS --> FS
    BACKUP_MGR --> FS
    RECENT_MGR --> FS
    
    IPC_MAIN <--> PRELOAD
    PRELOAD <--> CONTEXT_BRIDGE
    CONTEXT_BRIDGE <--> APP
    
    APP --> STATE
    STATE --> HOOKS
    HOOKS --> LOCALSTORAGE
    
    APP --> EDITOR
    APP --> TABS
    APP --> SEARCH
    APP --> STATUS
```

### Component Interaction

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React UI
    participant S as State Manager
    participant LS as LocalStorage
    participant P as Preload
    participant M as Main Process
    participant FS as File System

    U->>UI: Types in editor
    UI->>S: Update content
    S->>LS: Auto-save (2s timer)
    S->>P: saveBackup()
    P->>M: IPC invoke
    M->>FS: Write backup file
    FS-->>M: Success
    M-->>P: Result
    P-->>S: Backup saved
```

### Persistence Flow

```mermaid
flowchart TD
    START[App Start] --> LOAD_LS{LocalStorage Available?}
    LOAD_LS -->|Yes| RESTORE[Restore Tabs]
    LOAD_LS -->|No| DEFAULT[Create Default Tab]
    
    RESTORE --> CHECK_UNSAVED{Has Unsaved Content?}
    CHECK_UNSAVED -->|Yes| NOTIFY[Show Recovery Notification]
    CHECK_UNSAVED -->|No| EDITOR[Show Editor]
    DEFAULT --> EDITOR
    NOTIFY --> EDITOR
    
    EDITOR --> AUTO_SAVE[Auto-Save Timer 2s]
    AUTO_SAVE --> SAVE_LS[Save to LocalStorage]
    AUTO_SAVE --> SAVE_BACKUP[Save Backup Files]
    
    SAVE_LS --> EDITOR
    SAVE_BACKUP --> EDITOR
    
    EDITOR --> USER_EDIT[User Edits]
    USER_EDIT --> AUTO_SAVE
```

## Core Components

### 1. Main Process (`electron/main.ts`)

**Responsibilities**:
- Create and manage application window
- Build native menus
- Handle IPC communication
- Perform file system operations
- Manage backup files
- Track recent files

**Key Functions**:

```typescript
function createWindow(): void
// Creates the main BrowserWindow with proper configuration

function createMenu(): void
// Builds native menu with recent files submenu

async function handleOpenFile(): Promise<FileData>
// Opens file dialog and reads file content

async function handleSaveFile(path: string, content: string): Promise<Result>
// Saves file to disk

async function saveBackup(tabId: string, fileName: string, content: string): Promise<Result>
// Creates backup file in temp directory
```

**IPC Handlers**:
- `open-file-dialog` - Show open dialog
- `save-file-dialog` - Show save dialog
- `save-file` - Save file to disk
- `read-file` - Read file content
- `save-backup` - Create backup file
- `list-backups` - List all backup files
- `delete-backup` - Delete specific backup
- `add-recent-file` - Add to recent files
- `get-recent-files` - Retrieve recent files list

### 2. Preload Script (`electron/preload.ts`)

**Responsibilities**:
- Expose safe APIs to renderer
- Bridge IPC communication
- Maintain context isolation

**API Surface**:

```typescript
interface ElectronAPI {
  // File operations
  openFileDialog(): Promise<FileData | null>;
  saveFileDialog(defaultPath?: string): Promise<string | null>;
  saveFile(path: string, content: string): Promise<Result>;
  readFile(path: string): Promise<Result>;
  
  // Backup operations
  saveBackup(tabId: string, fileName: string, content: string): Promise<Result>;
  listBackups(): Promise<BackupList>;
  deleteBackup(path: string): Promise<Result>;
  
  // Recent files
  addRecentFile(path: string): Promise<Result>;
  getRecentFiles(): Promise<string[]>;
  
  // Menu events
  onMenuNewFile(callback: () => void): void;
  onMenuOpenFile(callback: () => void): void;
  onMenuSaveFile(callback: () => void): void;
  onMenuSaveAsFile(callback: () => void): void;
  onMenuCloseTab(callback: () => void): void;
  onMenuFind(callback: () => void): void;
  onMenuReplace(callback: () => void): void;
  onOpenRecentFile(callback: (data: FileData) => void): void;
}
```

### 3. React Application (`src/App.tsx`)

**Responsibilities**:
- Manage application state
- Handle user interactions
- Coordinate file operations
- Implement auto-save
- Manage tabs and editor

**State Structure**:

```typescript
interface Tab {
  id: string;                    // Unique identifier
  fileName: string;              // Display name
  filePath?: string;             // Disk path (if saved)
  content: string;               // File content
  modified: boolean;             // Unsaved changes flag
  cursorPosition: {              // Cursor tracking
    line: number;
    column: number;
  };
}

// Application state
const [tabs, setTabs] = useState<Tab[]>([]);
const [activeTabId, setActiveTabId] = useState<string>('');
const [searchVisible, setSearchVisible] = useState<boolean>(false);
const [recoveryNotification, setRecoveryNotification] = useState<boolean>(false);
```

**Key Functions**:

```typescript
const createNewFile = (): void
// Creates new untitled file in new tab

const openFile = async (): Promise<void>
// Opens file dialog and loads file

const saveFile = async (): Promise<void>
// Saves current file (prompts if new)

const saveFileAs = async (): Promise<void>
// Always prompts for save location

const closeTab = (tabId: string): void
// Closes specific tab (or resets if last)

const handleContentChange = (value: string): void
// Updates tab content and modified flag
```

### 4. CodeMirror Editor

**Configuration**:

```typescript
<CodeMirror
  value={activeTab.content}
  height="100%"
  theme={oneDark}
  extensions={[getLanguageExtension(activeTab.fileName)]}
  onChange={handleContentChange}
  basicSetup={{
    lineNumbers: true,
    highlightActiveLineGutter: true,
    foldGutter: true,
    autocompletion: true,
    bracketMatching: true,
    closeBrackets: true,
    // ... more options
  }}
/>
```

**Language Extensions**:
- JavaScript/TypeScript - `@codemirror/lang-javascript`
- Python - `@codemirror/lang-python`
- HTML - `@codemirror/lang-html`
- CSS - `@codemirror/lang-css`
- JSON - `@codemirror/lang-json`
- Markdown - `@codemirror/lang-markdown`

## Data Flow

### File Opening Flow

1. **User Action**: Click "Open" or Cmd+O
2. **Menu Event**: Main process sends `menu-open-file` event
3. **Renderer**: Calls `window.electron.openFileDialog()`
4. **Preload**: Forwards to main via IPC
5. **Main**: Shows native dialog, reads file
6. **Main**: Returns `{ filePath, fileName, content }`
7. **Renderer**: Creates new tab with data
8. **Renderer**: Saves state to LocalStorage
9. **Renderer**: Adds to recent files

### Auto-Save Flow

1. **Timer**: Triggers every 2000ms
2. **LocalStorage**: Save all tabs as JSON
3. **Backup Check**: Iterate unsaved tabs
4. **IPC Call**: `saveBackup()` for each unsaved
5. **Main**: Write `.bak` files to temp dir
6. **Complete**: Timer resets for next cycle

### Search Flow

1. **User Action**: Press Cmd+F
2. **UI**: Show search panel
3. **User Input**: Types search term
4. **CodeMirror**: Built-in search highlights matches
5. **Navigation**: "Find Next" scrolls to matches
6. **Replace**: Updates content via state

## Persistence

### How your work is saved

There are three layers of protection for your work:

**Layer 1: In Memory**
Your tabs live in React state. Fast, but gone if the app crashes.

**Layer 2: LocalStorage**
Every 2 seconds, everything gets saved to the browser's storage. Survives app restarts.

**Layer 3: Backup Files**
Unsaved files also get backed up to your temp folder. Survives even if you clear browser data.

This means you're pretty safe. Your work is being saved constantly, you just don't notice it.

### LocalStorage Schema

```json
{
  "notepad-tabs": [
    {
      "id": "1673892847123",
      "fileName": "script.js",
      "filePath": "/Users/name/script.js",
      "content": "console.log('Hello');",
      "modified": false,
      "cursorPosition": { "line": 1, "column": 21 }
    }
  ],
  "notepad-active-tab": "1673892847123",
  "notepad-last-save": "2026-01-13T18:45:30.123Z"
}
```

### Backup File System

**Location**:
- macOS: `/tmp/notepad-pro-backups/`
- Windows: `%TEMP%\notepad-pro-backups\`

**File Format**: `{tabId}-{fileName}.bak`

**Example**: `1673892847123-untitled-1.bak`

**Content**: Raw file content (no metadata)

**Cleanup**: Manual or on successful save

### Recent Files

**Location**:
- macOS: `~/Library/Application Support/notepad-pro/recent-files.json`
- Windows: `%APPDATA%\notepad-pro\recent-files.json`

**Format**:
```json
[
  "/Users/name/Documents/file1.js",
  "/Users/name/Documents/file2.py",
  "/Users/name/Downloads/data.json"
]
```

**Behavior**:
- Max 10 files
- Most recent first
- Deduplicated

## IPC Communication

### Security Model

```
Renderer Process (Untrusted)
         ↓
Context Bridge (Whitelist APIs)
         ↓
Preload Script (Sanitize inputs)
         ↓
IPC Channel (Electron internal)
         ↓
Main Process (Trusted)
         ↓
Node.js APIs (File system, etc.)
```

### IPC Patterns

**Invoke/Handle** (Request-Response):
```typescript
// Renderer
const result = await window.electron.saveFile(path, content);

// Main
ipcMain.handle('save-file', async (event, path, content) => {
  // Perform operation
  return { success: true };
});
```

**Send/On** (One-way Events):
```typescript
// Main
mainWindow.webContents.send('menu-new-file');

// Renderer
window.electron.onMenuNewFile(() => {
  createNewFile();
});
```

## State Management

### React State Architecture

```
App Component
├── tabs: Tab[]                    // All open tabs
├── activeTabId: string            // Currently visible tab
├── searchVisible: boolean         // Search panel visibility
├── searchTerm: string             // Current search query
├── replaceTerm: string            // Replacement text
└── recoveryNotification: boolean  // Show recovery banner
```

### State Updates

**Immutable Updates**:
```typescript
// Good: Create new array
setTabs(tabs.map(tab =>
  tab.id === id ? { ...tab, content: newContent } : tab
));

// Bad: Mutate existing
tabs[0].content = newContent;
setTabs(tabs);
```

**Batch Updates**:
```typescript
// Multiple state updates are batched
setTabs(newTabs);
setActiveTabId(newId);
// Renders only once
```

## Security

Electron apps can be dangerous if not done right. Here's what I did:

**Context Isolation: ON**
The renderer (UI) can't directly access Node.js. Everything goes through the preload script.

**Node Integration: OFF**
No sneaky code execution from the renderer.

**Validated Inputs**
Everything coming from the UI gets checked before touching the file system.

```typescript
// Main process checks everything
ipcMain.handle('save-file', async (event, filePath, content) => {
  if (!filePath || typeof filePath !== 'string') {
    return { success: false, error: 'Invalid path' };
  }
  // Then do the actual work
});
```

Basically, the renderer is treated like untrusted input. Because it is.

## Performance

### What makes it fast

**Virtual Scrolling**
CodeMirror only renders what's visible. You can open huge files without issues.

**Memoization**
React components only re-render when they actually need to.

**Debounced Saves**
Auto-save runs every 2 seconds instead of on every keystroke. Your disk thanks me.

**Lazy Loading**
Language syntax modules load only when you open that file type.

The result? Fast, even on older machines.

## Why I Built It This Way

### Electron

Pros: One codebase for Mac and Windows. Access to file system and native dialogs.
Cons: Bigger app size, uses more memory.

I chose it because shipping to both platforms is way easier than maintaining two native apps.

### React

Honestly? I know React well. It's fast enough, the component model is clean, and there's a huge ecosystem.

### CodeMirror 6

Tried a few editors. CodeMirror 6 had the best performance with large files and the API actually makes sense. Plus it handles virtual scrolling out of the box.

### TypeScript

Catch bugs at compile time instead of runtime. The extra typing is worth it for a project this size.

### Vite

Hot module reloading is ridiculously fast. Webpack was too slow during development.

---

## What's Next

Things that could be better:

1. Actual tests (currently it's all manual)
2. Better error handling in some places
3. Accessibility improvements
4. Plugin system for extensibility

Feel free to tackle any of these if you're interested.

---

Got questions about the architecture? Open an issue.
