# Notepad Pro

A modern text editor for macOS and Windows. Think Notepad++ but rebuilt from scratch with web technologies.

Built with Electron, React, and TypeScript. Fast, lightweight, and packed with features developers actually use.

[Features](#-features) • [Get Started](#-installation) • [Architecture](#-architecture) • [Contributing](#-contributing)

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Installation](#-installation)
- [Development](#-development)
- [Building & Distribution](#-building--distribution)
- [Project Structure](#-project-structure)
- [Detailed Documentation](#-detailed-documentation)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Configuration](#-configuration)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Core Features
- 📝 **Multi-Tab Interface** - Edit multiple files simultaneously with visual tab management
- 🎨 **Syntax Highlighting** - Rich syntax highlighting for 10+ programming languages
- 🌙 **Dark Theme** - Professional One Dark color scheme with excellent readability
- 💾 **Advanced File Operations** - New, Open, Save, Save As with native dialogs
- 🔍 **Search & Replace** - Quick search panel with find and replace functionality
- ⚡ **Fast & Lightweight** - Optimized performance with minimal resource usage
- 🖥️ **True Cross-Platform** - Native experience on both Windows and macOS

### Persistence & Recovery Features
- 💿 **LocalStorage Draft Persistence** - Automatic saving of all unsaved drafts
- ⏱️ **Auto-Save (2s interval)** - Background auto-save every 2 seconds
- 🔄 **Crash Recovery** - Automatic recovery of unsaved work after crashes
- 📦 **Backup System** - File-based backups in system temp directory
- 📚 **Recent Files** - Quick access to last 10 opened files

### Editor Features
- 🔢 **Line Numbers** - Always-visible line numbering
- 📍 **Cursor Position Tracking** - Real-time line/column display
- 📊 **Character Count** - Live character counter in status bar
- 🎯 **Auto-Completion** - Smart code completion
- 🔗 **Bracket Matching** - Visual bracket/parenthesis matching
- 📐 **Code Folding** - Collapse/expand code blocks
- 🎨 **Multiple Selections** - Edit multiple locations simultaneously

### Supported Languages

Works with JavaScript, TypeScript, Python, HTML, CSS, JSON, and Markdown out of the box. Syntax highlighting kicks in automatically based on the file extension.

JSON and Markdown get special treatment with color-coded syntax that makes them easier to read.

---

## 🏗️ Architecture

---

## 🏗️ Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "User Interface Layer"
        UI[React UI Components]
        CM[CodeMirror Editor]
        TABS[Tab Manager]
        SEARCH[Search Panel]
        STATUS[Status Bar]
    end

    subgraph "Application Layer"
        APP[App.tsx - Main Component]
        STATE[React State Management]
        HOOKS[Custom Hooks & Effects]
    end

    subgraph "IPC Bridge Layer"
        PRELOAD[Preload Script]
        IPC_API[IPC API Bridge]
    end

    subgraph "Electron Main Process"
        MAIN[Main Process]
        WINDOW[Window Manager]
        MENU[Menu Builder]
        IPC_HANDLERS[IPC Handlers]
    end

    subgraph "System Integration"
        FS[File System]
        DIALOG[Native Dialogs]
        OS[Operating System]
    end

    subgraph "Persistence Layer"
        LOCALSTORAGE[LocalStorage]
        BACKUP[Backup Files System]
        RECENT[Recent Files DB]
        AUTOSAVE[Auto-Save Timer]
    end

    UI --> APP
    CM --> APP
    TABS --> APP
    SEARCH --> APP
    STATUS --> APP
    
    APP --> STATE
    STATE --> HOOKS
    HOOKS --> IPC_API
    
    IPC_API --> PRELOAD
    PRELOAD --> IPC_HANDLERS
    
    IPC_HANDLERS --> MAIN
    MAIN --> WINDOW
    MAIN --> MENU
    
    IPC_HANDLERS --> FS
    IPC_HANDLERS --> DIALOG
    DIALOG --> OS
    
    HOOKS --> LOCALSTORAGE
    HOOKS --> AUTOSAVE
    AUTOSAVE --> BACKUP
    IPC_HANDLERS --> BACKUP
    IPC_HANDLERS --> RECENT
    
    FS --> OS

    style UI fill:#e1f5ff
    style APP fill:#fff9c4
    style MAIN fill:#f8bbd0
    style LOCALSTORAGE fill:#c8e6c9
    style FS fill:#d1c4e9
```

### Component Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant React UI
    participant IPC Bridge
    participant Main Process
    participant File System
    participant LocalStorage

    User->>React UI: Open File
    React UI->>IPC Bridge: openFileDialog()
    IPC Bridge->>Main Process: IPC Invoke
    Main Process->>File System: Show Open Dialog
    File System-->>Main Process: File Path Selected
    Main Process->>File System: Read File Content
    File System-->>Main Process: File Content
    Main Process-->>IPC Bridge: Return File Data
    IPC Bridge-->>React UI: File Object
    React UI->>React UI: Create New Tab
    React UI->>LocalStorage: Save Tab State
    
    Note over React UI,LocalStorage: Auto-Save Timer (2s)
    
    loop Every 2 seconds
        React UI->>LocalStorage: Save All Tabs
        React UI->>IPC Bridge: saveBackup()
        IPC Bridge->>Main Process: IPC Invoke
        Main Process->>File System: Write Backup File
    end
```

### Data Flow Architecture

```mermaid
flowchart LR
    subgraph Input
        USER_INPUT[User Actions]
        MENU_EVENTS[Menu Events]
        KEYBOARD[Keyboard Shortcuts]
    end

    subgraph Processing
        EVENT_HANDLERS[Event Handlers]
        STATE_MANAGER[State Manager]
        FILE_OPS[File Operations]
    end

    subgraph Storage
        MEMORY[In-Memory State]
        LOCAL[LocalStorage]
        TEMP[Temp Backup Files]
        DISK[Disk Files]
    end

    subgraph Output
        EDITOR_VIEW[Editor View]
        TAB_VIEW[Tab View]
        STATUS_VIEW[Status Bar]
        NOTIFICATIONS[Notifications]
    end

    USER_INPUT --> EVENT_HANDLERS
    MENU_EVENTS --> EVENT_HANDLERS
    KEYBOARD --> EVENT_HANDLERS
    
    EVENT_HANDLERS --> STATE_MANAGER
    STATE_MANAGER --> FILE_OPS
    
    FILE_OPS --> MEMORY
    FILE_OPS --> LOCAL
    FILE_OPS --> TEMP
    FILE_OPS --> DISK
    
    MEMORY --> EDITOR_VIEW
    MEMORY --> TAB_VIEW
    MEMORY --> STATUS_VIEW
    MEMORY --> NOTIFICATIONS
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18.2** - UI component library
- **TypeScript 5.3** - Type-safe JavaScript
- **CodeMirror 6** - Advanced text editor component
- **Vite 5.0** - Fast build tool and dev server

### Backend (Electron)
- **Electron 28.1** - Desktop application framework
- **Node.js** - JavaScript runtime
- **Native Node APIs** - File system, dialogs, menus

### Development Tools
- **Concurrently** - Run multiple scripts simultaneously
- **Electron Builder** - Package and distribute
- **TypeScript Compiler** - Type checking and compilation

### Persistence
- **LocalStorage** - Browser-based storage for drafts
- **File System (fs)** - Backup files in temp directory
- **JSON** - Recent files and configuration storage

---

## 📦 Installation

### What you'll need
- Node.js 18+ and npm
- That's it

### Quick Start

```bash
# Get the code
git clone https://github.com/karthikyreddy/notepad.git
cd notepad

# Install and run
npm install
npm start
```

The app will open automatically. Changes you make to the code will reload instantly.

---

## 💻 Development

### Working on the code

```bash
npm start
```

This fires up the React dev server and launches Electron. Make changes to any file and they'll update instantly. DevTools open automatically so you can see what's happening.

### Useful commands

```bash
npm start              # Development mode
npm run build          # Production build
npm run package        # Create installer
```

### Workflow

1. Edit files in `src/` or `electron/`
2. Save and watch them reload
3. Check the console for any issues
4. Repeat

---

## 📦 Building & Distribution

### Build for Production

1. **Build the application**
```bash
npm run build
```

This creates production-ready files in `dist/`:
- `dist/renderer/` - Optimized React build
- `dist/main.js` - Compiled Electron main process
- `dist/preload.js` - Compiled preload script

2. **Package for distribution**
```bash
npm run package
```

This creates distributable packages in `release/`:
- **macOS**: `.dmg` installer
- **Windows**: `.exe` NSIS installer

### Platform-Specific Builds

```bash
# Build for current platform
npm run package

# Build for specific platform (requires electron-builder configuration)
npx electron-builder --mac
npx electron-builder --win
```

### Distribution Files Location

```
release/
├── mac/
│   └── Notepad Pro.dmg          # macOS installer
└── win-unpacked/
    └── Notepad Pro Setup.exe     # Windows installer
```

---

## 📁 Project Structure

```
notepad-pro/
├── electron/                     # Electron main process
│   ├── main.ts                   # Main process entry point
│   │   ├── Window management
│   │   ├── Menu creation
│   │   ├── IPC handlers
│   │   ├── File operations
│   │   ├── Backup system
│   │   └── Recent files management
│   └── preload.ts                # Preload script (IPC bridge)
│       └── Context bridge API
│
├── src/                          # React application
│   ├── App.tsx                   # Main application component
│   │   ├── Tab management
│   │   ├── File operations
│   │   ├── Auto-save logic
│   │   ├── Search/replace
│   │   └── State management
│   ├── App.css                   # Application styles
│   ├── main.tsx                  # React entry point
│   └── types/
│       └── electron.d.ts         # TypeScript definitions
│
├── dist/                         # Build output (generated)
│   ├── renderer/                 # Built React app
│   ├── main.js                   # Compiled main process
│   └── preload.js                # Compiled preload script
│
├── release/                      # Packaged apps (generated)
│   ├── mac/                      # macOS builds
│   └── win/                      # Windows builds
│
├── node_modules/                 # Dependencies
│
├── index.html                    # HTML template
├── package.json                  # Project configuration
├── tsconfig.json                 # TypeScript config (React)
├── tsconfig.electron.json        # TypeScript config (Electron)
├── tsconfig.node.json            # TypeScript config (Vite)
├── vite.config.ts                # Vite configuration
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

### Key Files Explained

#### `electron/main.ts`
Main Electron process handling:
- Window creation and management
- Native menu building with recent files
- IPC communication handlers
- File system operations
- Backup file management
- Recent files tracking

#### `electron/preload.ts`
Secure bridge between renderer and main process:
- Exposes safe IPC APIs to renderer
- Context isolation for security
- Type-safe communication layer

#### `src/App.tsx`
Main React component containing:
- Multi-tab state management
- File operations (new, open, save)
- Auto-save timer (2-second interval)
- LocalStorage persistence
- Search and replace functionality
- Recent file handling

#### `src/App.css`
Styling for:
- Dark theme (One Dark inspired)
- Tab interface
- Editor container
- Search panel
- Status bar
- Recovery notifications

---

## 📚 Detailed Documentation

### Persistence System

#### 1. LocalStorage Persistence
**Location**: Browser's LocalStorage
**Update Frequency**: Every 2 seconds
**Data Stored**:
```json
{
  "notepad-tabs": [
    {
      "id": "1673892847123",
      "fileName": "untitled-1",
      "content": "file content here",
      "modified": false,
      "cursorPosition": { "line": 1, "column": 1 }
    }
  ],
  "notepad-active-tab": "1673892847123",
  "notepad-last-save": "2026-01-13T18:30:45.123Z"
}
```

**Recovery Flow**:
1. App starts → Check LocalStorage
2. If data exists → Restore tabs
3. If unsaved content → Show recovery notification
4. Auto-save timer starts immediately

#### 2. Backup File System
**Location**: 
- macOS: `/tmp/notepad-pro-backups/`
- Windows: `%TEMP%\notepad-pro-backups\`

**File Naming**: `{tabId}-{fileName}.bak`
**Example**: `1673892847123-untitled-1.bak`

**Backup Strategy**:
- Only unsaved files (no `filePath`) are backed up
- Updates every 2 seconds with auto-save
- Survives app crashes and system restarts
- Cleaned up manually or on tab close

#### 3. Recent Files
**Location**: `{userData}/recent-files.json`
- macOS: `~/Library/Application Support/notepad-pro/recent-files.json`
- Windows: `%APPDATA%\notepad-pro\recent-files.json`

**Data Structure**:
```json
[
  "/Users/username/Documents/file1.js",
  "/Users/username/Documents/file2.py",
  "/Users/username/Documents/file3.html"
]
```

**Behavior**:
- Stores last 10 opened files
- Most recent at the top
- Updates on every file open/save
- Accessible via File → Open Recent menu

### State Management

The application uses React hooks for state management:

```typescript
// Tab State
const [tabs, setTabs] = useState<Tab[]>([...])
const [activeTabId, setActiveTabId] = useState('1')

// UI State
const [searchVisible, setSearchVisible] = useState(false)
const [recoveryNotification, setRecoveryNotification] = useState(false)

// Search State
const [searchTerm, setSearchTerm] = useState('')
const [replaceTerm, setReplaceTerm] = useState('')
```

### IPC Communication

**Renderer → Main Process**:
```typescript
// File operations
await window.electron.openFileDialog()
await window.electron.saveFile(path, content)

// Backup operations
await window.electron.saveBackup(tabId, fileName, content)
await window.electron.listBackups()

// Recent files
await window.electron.addRecentFile(path)
await window.electron.getRecentFiles()
```

**Main → Renderer Process**:
```typescript
// Menu events
window.electron.onMenuNewFile(callback)
window.electron.onMenuOpenFile(callback)
window.electron.onMenuSaveFile(callback)
window.electron.onOpenRecentFile(callback)
```

### Language Support Implementation

Syntax highlighting is automatically detected by file extension:

```typescript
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
      return json();  // Color differentiation included
    case 'md':
      return markdown();  // Color differentiation included
    default:
      return [];  // Plain text
  }
}
```

**JSON Color Differentiation**:
- Keys: Orange
- Strings: Green  
- Numbers: Light blue
- Booleans: Purple
- Null: Gray

**Markdown Color Differentiation**:
- Headers: Bold blue
- Links: Underlined blue
- Code blocks: Gray background
- Bold/Italic: Styled appropriately
- Lists: Indented with bullets

---

## Building

### Build for development:
```bash
npm run build
```

### Package for distribution:
```bash
npm run package
```

This will create distributable packages for your platform:
- **macOS**: DMG file in `release/` directory
- **Windows**: NSIS installer in `release/` directory

## Keyboard Shortcuts

### File Operations
- `Cmd/Ctrl + N` - New file
- `Cmd/Ctrl + O` - Open file
- `Cmd/Ctrl + S` - Save file
- `Cmd/Ctrl + Shift + S` - Save as
- `Cmd/Ctrl + W` - Close tab

### Editing
- `Cmd/Ctrl + F` - Find
- `Cmd/Ctrl + H` - Replace
- `Cmd/Ctrl + Z` - Undo
- `Cmd/Ctrl + Shift + Z` - Redo
- `Cmd/Ctrl + X` - Cut
- `Cmd/Ctrl + C` - Copy
- `Cmd/Ctrl + V` - Paste

## ⌨️ Keyboard Shortcuts

### File Operations
| Shortcut | Action | Description |
|----------|--------|-------------|
| `Cmd/Ctrl + N` | New file | Create a new untitled file in a new tab |
| `Cmd/Ctrl + O` | Open file | Open file browser to select a file |
| `Cmd/Ctrl + S` | Save file | Save current file (prompts for path if new) |
| `Cmd/Ctrl + Shift + S` | Save as | Save current file with a new name/location |
| `Cmd/Ctrl + W` | Close tab | Close the currently active tab |
| `Cmd/Ctrl + Q` | Quit | Exit the application (macOS) |

### Editing
| Shortcut | Action | Description |
|----------|--------|-------------|
| `Cmd/Ctrl + Z` | Undo | Undo last change |
| `Cmd/Ctrl + Shift + Z` | Redo | Redo previously undone change |
| `Cmd/Ctrl + X` | Cut | Cut selected text |
| `Cmd/Ctrl + C` | Copy | Copy selected text |
| `Cmd/Ctrl + V` | Paste | Paste clipboard content |
| `Cmd/Ctrl + A` | Select all | Select all text in current file |

### Search & Replace
| Shortcut | Action | Description |
|----------|--------|-------------|
| `Cmd/Ctrl + F` | Find | Open search panel |
| `Cmd/Ctrl + H` | Replace | Open replace panel |
| `Esc` | Close search | Close search/replace panel |

### View
| Shortcut | Action | Description |
|----------|--------|-------------|
| `Cmd/Ctrl + +` | Zoom in | Increase editor font size |
| `Cmd/Ctrl + -` | Zoom out | Decrease editor font size |
| `Cmd/Ctrl + 0` | Reset zoom | Reset editor font size to default |
| `Cmd/Ctrl + Shift + I` | DevTools | Toggle developer tools (dev mode) |
| `F11` | Fullscreen | Toggle fullscreen mode |

---

## ⚙️ Configuration

### Application Settings

The application stores configuration in the following locations:

**macOS**:
- Application data: `~/Library/Application Support/notepad-pro/`
- Cache: `~/Library/Caches/notepad-pro/`
- Logs: `~/Library/Logs/notepad-pro/`

**Windows**:
- Application data: `%APPDATA%\notepad-pro\`
- Cache: `%LOCALAPPDATA%\notepad-pro\`
- Logs: `%USERPROFILE%\AppData\Roaming\notepad-pro\logs\`

### Customization

#### Editor Settings (CodeMirror)
Edit `src/App.tsx` to customize editor behavior:

```typescript
basicSetup={{
  lineNumbers: true,              // Show line numbers
  highlightActiveLineGutter: true, // Highlight active line in gutter
  highlightSpecialChars: true,    // Highlight special characters
  foldGutter: true,               // Enable code folding
  drawSelection: true,            // Draw selection background
  indentOnInput: true,            // Auto-indent on input
  bracketMatching: true,          // Match brackets
  closeBrackets: true,            // Auto-close brackets
  autocompletion: true,           // Enable auto-completion
  highlightActiveLine: true,      // Highlight active line
  highlightSelectionMatches: true, // Highlight matching selections
}}
```

#### Theme Customization
The app uses the One Dark theme. To change themes, edit `src/App.tsx`:

```typescript
import { oneDark } from '@codemirror/theme-one-dark';
// Or import other themes:
// import { githubLight } from '@uiw/codemirror-theme-github';

<CodeMirror
  theme={oneDark}  // Change theme here
  ...
/>
```

#### Auto-Save Interval
Change auto-save frequency in `src/App.tsx`:

```typescript
const timer = setInterval(() => {
  // Auto-save logic
}, 2000);  // Change from 2000ms (2s) to desired interval
```

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Getting Started

1. **Fork the repository**
2. **Clone your fork**
```bash
git clone https://github.com/your-username/notepad-pro.git
cd notepad-pro
```

3. **Create a feature branch**
```bash
git checkout -b feature/your-feature-name
```

4. **Make your changes**
5. **Test thoroughly**
```bash
npm start  # Test in development
npm run build  # Test production build
npm run package  # Test packaged app
```

6. **Commit your changes**
```bash
git add .
git commit -m "feat: add your feature description"
```

7. **Push to your fork**
```bash
git push origin feature/your-feature-name
```

8. **Create a Pull Request**

### Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

### Code Style

- Use TypeScript for type safety
- Follow existing code formatting
- Add comments for complex logic
- Keep functions small and focused
- Use meaningful variable names

### Testing

Before submitting a PR:
- [ ] Test all file operations
- [ ] Verify auto-save functionality
- [ ] Check recent files menu
- [ ] Test on target platform (macOS/Windows)
- [ ] Ensure no console errors
- [ ] Verify all keyboard shortcuts work

### Areas for Contribution

- 🐛 **Bug Fixes** - Fix reported issues
- ✨ **Features** - Add new functionality
- 📝 **Documentation** - Improve docs
- 🎨 **Themes** - Add new color themes
- 🌍 **Localization** - Add translations
- ⚡ **Performance** - Optimize code
- 🧪 **Tests** - Add unit/integration tests

---

## 📄 License

MIT License

Copyright (c) 2026 

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## � Questions?

Open an issue on GitHub or start a discussion. I usually respond within a day or two.

---

## 🗺️ What's Next

Things I'm thinking about adding:

**Soon**
- Find in files across your project
- Split view for comparing code
- Multiple cursors (because who doesn't love those)
- Command palette

**Eventually**
- Plugin system so you can extend it yourself
- Git integration
- Terminal panel
- Custom themes

No promises on timelines. This is a side project and I work on it when I can.

---

Built because I wanted a fast, simple text editor that didn't feel bloated. Hope you find it useful. Have used co-pilot wherever needed and to generate document.

[⬆ back to top](#notepad-pro)
