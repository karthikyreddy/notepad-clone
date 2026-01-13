# Contributing to Notepad Pro

Thanks for checking this out! If you want to contribute, here's everything you need to know.

## Table of Contents

- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Pull Requests](#pull-requests)
- [Code Style](#code-style)

## Getting Started

### What you need

- Node.js 18+
- npm
- A code editor (VS Code works great)

### Setting up

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/your-username/notepad-pro.git
cd notepad-pro
npm install

# Create a branch for your work
git checkout -b fix-something-cool

# Start coding
npm start
```

## How to Contribute

### Found a bug?

Check if someone already reported it. If not, open an issue with:
- What happened
- What you expected
- Steps to reproduce it
- Your OS and app version

### Want to add something?

Open an issue first to discuss it. This saves everyone time if the feature doesn't fit the project's direction.

### Fixing a bug or adding a feature?

1. Make your changes
2. Test them thoroughly
3. Open a pull request

That's it!

## Development Setup

### Project Structure

```
notepad-pro/
├── electron/           # Electron main process
│   ├── main.ts        # Entry point, window management
│   └── preload.ts     # Renderer-main bridge
├── src/               # React application
│   ├── App.tsx        # Main component
│   ├── App.css        # Styles
│   └── types/         # TypeScript definitions
├── dist/              # Build output
└── release/           # Packaged applications
```

### Key Technologies

- **Electron 28.1** - Desktop framework
- **React 18.2** - UI library
- **TypeScript 5.3** - Programming language
- **Vite 5.0** - Build tool
- **CodeMirror 6** - Text editor component

### Running Tests

Currently, the project uses manual testing. Automated tests are a welcome contribution!

To manually test:
```bash
# Start in development mode
npm start

# Build for production
npm run build

# Package the application
npm run package
```

### Building

```bash
# Build renderer (React app)
npm run build:renderer

# Build main process (Electron)
npm run build:electron

# Build everything
npm run build

# Package for distribution
npm run package
```

## Pull Request Process

1. **Update your fork** with the latest changes from upstream:
```bash
git fetch upstream
git rebase upstream/main
```

2. **Make your changes** in a feature branch
3. **Write descriptive commit messages** following [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation only
   - `style:` - Code style (formatting, semicolons, etc.)
   - `refactor:` - Code refactoring
   - `test:` - Adding tests
   - `chore:` - Maintenance

4. **Push your changes** to your fork:
```bash
git push origin feature/your-feature-name
```

5. **Create a Pull Request** on GitHub with:
   - A clear title
   - Description of changes
   - Link to related issues
   - Screenshots (if UI changes)

6. **Wait for review** - maintainers will review your PR and may request changes

7. **Address feedback** and push updates

8. Once approved, your PR will be merged!

## Code Style

Just follow what's already there:

- TypeScript for everything
- 2 spaces for indentation
- Single quotes for strings
- Semicolons at the end

```typescript
// Good
const greeting = 'Hello';
const items = ['a', 'b', 'c'];

// Not so good
const greeting = "Hello"
const items = ['a', 'b', 'c']
```

### Commit messages

Keep them simple but descriptive:

```
fix: tab switching bug
feat: add python syntax highlighting
docs: update readme
```

## Testing

Before submitting your changes, make sure:

- The app runs (`npm start`)
- Your changes actually work
- You didn't break existing features
- File operations still work (open, save, etc.)
- Tabs behave correctly

No automated tests yet - that's actually a good first contribution if you're into that sort of thing!

## Documentation

### Code Comments

Add comments for:
- Complex algorithms
- Non-obvious business logic
- Workarounds for bugs
- TODOs and FIXMEs

```typescript
// Calculate the optimal tab width based on available space
// This prevents tabs from becoming too small to be clickable
const calculateTabWidth = (totalWidth: number, tabCount: number): number => {
  const minTabWidth = 120;
  const maxTabWidth = 200;
  // ... implementation
};
```

### Updating Documentation

When adding features, update:
- README.md - User-facing documentation
- CONTRIBUTING.md - Developer documentation (this file)
- Code comments - Inline documentation
- TypeScript types - Type definitions

## Questions?

Just open an issue or discussion on GitHub. Happy to help!

Thanks for contributing! 🚀
