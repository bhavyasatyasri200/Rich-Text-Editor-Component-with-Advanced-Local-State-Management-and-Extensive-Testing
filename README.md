# Rich Text Editor

A feature-rich, production-ready Rich Text Editor component built with React, featuring advanced state management, comprehensive testing, accessibility compliance, and responsive design.

![React](https://img.shields.io/badge/React-18.2.0-blue)
![Vite](https://img.shields.io/badge/Vite-5.0.8-purple)
![Vitest](https://img.shields.io/badge/Vitest-1.0.4-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Table of Contents

- [Features](#features)
- [Demo](#demo)
- [Installation](#installation)
- [Usage](#usage)
- [Architecture](#architecture)
- [State Management](#state-management)
- [Accessibility](#accessibility)
- [Testing](#testing)
- [Responsive Design](#responsive-design)
- [Docker Deployment](#docker-deployment)
- [Project Structure](#project-structure)
- [Key Technologies](#key-technologies)
- [Browser Support](#browser-support)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Functionality
- ✅ **Rich Text Editing**: Create and edit formatted text with paragraphs, headings (H1-H3), bold, italic, and underline
- ✅ **Undo/Redo**: Full undo/redo functionality with history management (up to 50 actions)
- ✅ **Keyboard Shortcuts**: Standard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+B, etc.)
- ✅ **Copy/Paste**: Native clipboard support with text sanitization
- ✅ **Selection Management**: Robust text selection and cursor position tracking

### Advanced Features
- ✅ **State Management**: Uses `useReducer` hook and Context API for efficient state management
- ✅ **Accessibility**: WCAG 2.1 AA compliant with full keyboard navigation and ARIA attributes
- ✅ **Responsive Design**: Adapts seamlessly from mobile (375px) to desktop (1920px+)
- ✅ **Error Handling**: React Error Boundaries for graceful error recovery
- ✅ **Loading States**: Smooth loading indicators for better UX
- ✅ **Presence Indicators**: Simulated user presence indicators
- ✅ **Performance Optimized**: Throttled onChange callbacks and memoized components

### Developer Experience
- ✅ **Comprehensive Testing**: Unit tests for reducer logic and integration tests for component interactions
- ✅ **TypeScript Ready**: Code structure supports easy TypeScript migration
- ✅ **Modular Architecture**: Clean component separation and reusable utilities
- ✅ **Docker Support**: Production-ready Docker configuration

## Demo

### Screenshots

#### Desktop View
![Desktop View](screenshots/desktop.png)

#### Tablet View
![Tablet View](screenshots/tablet.png)

#### Mobile View
![Mobile View](screenshots/mobile.png)

### Video Demo
[Watch the video demo on YouTube/Vimeo/Loom](https://example.com/demo) - *Note: Replace with your actual video link*

## Installation

### Prerequisites
- Node.js 18+ and npm
- Git

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/rich-text-editor.git
   cd rich-text-editor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173` (or the port shown in terminal)

### Command Cheat Sheet

#### Local development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

#### Testing

```bash
# Run all tests in watch mode
npm test

# Run all tests once (CI-style)
npm test -- --run

# Run a single test file
npm test -- --run src/tests/RichTextEditor.test.jsx

# Run tests with coverage (requires coverage plugin, see Testing section)
npm run test:coverage
```

#### Docker

```bash
# Build and run with Docker Compose
docker compose up --build -d

# View logs
docker compose logs -f

# Stop containers
docker compose down

# Build image manually
docker build -t rich-text-editor .

# Run built image manually
docker run -p 3000:80 rich-text-editor
```

### Environment Variables

Copy `.env.example` to `.env` and configure as needed:

```bash
cp .env.example .env
```

Available environment variables:
- `NODE_ENV`: Set to `development`, `production`, or `test`
- `VITE_PORT`: Port for development server (default: 5173)

## Usage

### Basic Usage

```jsx
import RichTextEditor from './components/RichTextEditor'

function App() {
  const [content, setContent] = useState('')

  const handleChange = (newContent) => {
    setContent(newContent)
    // newContent is an HTML string
    console.log('Editor content:', newContent)
  }

  return (
    <RichTextEditor
      initialContent="<p>Start typing here...</p>"
      onChange={handleChange}
    />
  )
}
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialContent` | `string` | `'<p></p>'` | Initial HTML content for the editor |
| `onChange` | `function` | `undefined` | Callback fired when content changes (throttled to 300ms). Receives HTML string as argument |

### Example: Saving Content

```jsx
import { useState } from 'react'
import RichTextEditor from './components/RichTextEditor'

function App() {
  const [content, setContent] = useState('')

  const handleSave = async () => {
    // Save content to backend
    await fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
  }

  return (
    <>
      <RichTextEditor
        initialContent="<p>Your content here</p>"
        onChange={setContent}
      />
      <button onClick={handleSave}>Save</button>
    </>
  )
}
```

## Architecture

### Component Structure

```
RichTextEditor (Main Component)
├── EditorToolbar (Formatting controls)
├── EditorContent (Editable area)
└── PresenceIndicators (User presence)
```

### State Management Flow

```
User Action → EditorContent/EditorToolbar
    ↓
Dispatch Action → useEditorReducer
    ↓
Reducer Updates State → EditorContext
    ↓
Components Re-render → UI Updates
    ↓
onChange Callback (throttled) → Parent Component
```

### Key Design Decisions

1. **useReducer over useState**: Complex state transitions (undo/redo history) benefit from reducer pattern
2. **Context API**: Eliminates prop drilling for editor state across nested components
3. **contentEditable**: Chosen for flexibility and native browser support
4. **History Management**: Stores previous states in array with pointer for efficient undo/redo
5. **Throttled onChange**: Prevents excessive parent re-renders while maintaining responsiveness

## State Management

### State Structure

```javascript
{
  content: string,           // Current HTML content
  history: Array<{           // Undo/redo history
    content: string,
    timestamp: number
  }>,
  historyPointer: number,    // Current position in history (-1 = no history)
  selection: Object | null   // Current text selection data
}
```

### Available Actions

- `SET_CONTENT`: Update editor content (adds to history)
- `APPLY_STYLE`: Apply formatting style (adds to history)
- `UNDO`: Restore previous state
- `REDO`: Restore next state
- `SET_SELECTION`: Save current selection
- `INIT_CONTENT`: Initialize content (clears history)

### History Management

- Maximum 50 history entries (configurable)
- New actions after UNDO clear future history
- History pointer tracks current position
- Empty history disables undo/redo buttons

## Accessibility

### WCAG 2.1 AA Compliance

- ✅ **Keyboard Navigation**: All interactive elements accessible via Tab/Shift+Tab
- ✅ **ARIA Labels**: Descriptive labels for all toolbar buttons
- ✅ **Roles**: Proper semantic roles (`toolbar`, `textbox`, `application`)
- ✅ **Focus Management**: Clear focus indicators and logical tab order
- ✅ **Screen Reader Support**: Hidden labels for icon-only buttons
- ✅ **Contrast Ratios**: Meets WCAG AA standards (4.5:1 for text)

### Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Bold | `Ctrl/Cmd + B` |
| Italic | `Ctrl/Cmd + I` |
| Underline | `Ctrl/Cmd + U` |
| Undo | `Ctrl/Cmd + Z` |
| Redo | `Ctrl/Cmd + Y` or `Ctrl/Cmd + Shift + Z` |
| Navigate Toolbar | `Tab` / `Shift + Tab` |

### ARIA Attributes

- `role="toolbar"` on toolbar container
- `role="textbox"` and `aria-multiline="true"` on editor content
- `aria-label` on all interactive buttons
- `role="status"` on presence indicators
- `role="alert"` on error boundary

## Testing

### Running Tests

```bash
# Run all tests in watch mode
npm test

# Run all tests once (recommended for CI)
npm test -- --run

# Run tests with coverage (after installing coverage plugin)
npm run test:coverage

# Run tests with Vitest UI
npm test -- --ui
```

> **Note**: To use coverage for this project’s Vitest version, install a compatible coverage plugin once:
>
> ```bash
> npm install -D @vitest/coverage-v8@1.6.1
> ```

### Test Coverage

- **Unit Tests**: Reducer logic, utility functions
- **Integration Tests**: Component interactions, user flows
- **Coverage Target**: Critical paths (reducer, undo/redo, styling)

### Test Files

- `src/tests/useEditorReducer.test.js`: Unit tests for state reducer
- `src/tests/RichTextEditor.test.jsx`: Integration tests for editor component

### Example Test

```javascript
it('should handle undo action', () => {
  const { result } = renderHook(() => useEditorReducer('<p>Initial</p>'))
  
  act(() => {
    result.current[1]({ type: 'SET_CONTENT', payload: '<p>Updated</p>' })
  })
  
  act(() => {
    result.current[1]({ type: 'UNDO' })
  })
  
  expect(result.current[0].content).toBe('<p>Initial</p>')
})
```

## Responsive Design

### Breakpoints

- **Mobile**: 375px - 480px
- **Tablet**: 481px - 768px
- **Desktop**: 769px - 1920px+
- **Large Desktop**: 1921px+

### Responsive Features

- Toolbar wraps on smaller screens
- Font sizes scale appropriately
- Touch-friendly button sizes on mobile
- Optimized spacing and padding
- Horizontal scrolling prevented

### Testing Responsiveness

Use browser DevTools to test at different viewport sizes:
- Chrome: F12 → Toggle device toolbar (Ctrl+Shift+M)
- Firefox: F12 → Responsive Design Mode (Ctrl+Shift+M)

## Docker Deployment

### Build and Run with Docker Compose

```bash
# Build and start container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop container
docker-compose down
```

The application will be available at `http://localhost:3000`

### Build Docker Image Manually

```bash
# Build image
docker build -t rich-text-editor .

# Run container
docker run -p 3000:80 rich-text-editor
```

### Docker Configuration

- **Base Image**: `node:18-alpine` (build), `nginx:alpine` (production)
- **Port**: 80 (container) → 3000 (host)
- **Health Check**: Configured for container monitoring
- **Nginx**: Optimized configuration with gzip and caching

## Project Structure

```
rich-text-editor/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   └── RichTextEditor/
│   │       ├── RichTextEditor.jsx      # Main component
│   │       ├── EditorContent.jsx       # Editable area
│   │       ├── EditorToolbar.jsx      # Formatting toolbar
│   │       ├── PresenceIndicators.jsx # User presence
│   │       └── *.module.css           # Component styles
│   ├── contexts/
│   │   └── EditorContext.jsx          # React Context
│   ├── hooks/
│   │   └── useEditorReducer.js        # State reducer hook
│   ├── utils/
│   │   └── editorUtils.js             # Helper functions
│   ├── styles/
│   │   ├── index.css                  # Global styles
│   │   └── App.css                    # App styles
│   ├── tests/
│   │   ├── setup.js                   # Test configuration
│   │   ├── useEditorReducer.test.js   # Reducer tests
│   │   └── RichTextEditor.test.jsx    # Component tests
│   ├── App.jsx                        # Root component
│   ├── ErrorBoundary.jsx              # Error handling
│   └── main.jsx                       # Entry point
├── Dockerfile                          # Docker configuration
├── docker-compose.yml                  # Docker Compose config
├── nginx.conf                          # Nginx configuration
├── vite.config.js                      # Vite configuration
├── package.json                        # Dependencies
└── README.md                           # This file
```

## Key Technologies

- **React 18.2**: UI library with hooks
- **Vite 5.0**: Build tool and dev server
- **Vitest**: Fast unit test runner
- **React Testing Library**: Component testing utilities
- **CSS Modules**: Scoped component styles
- **Docker**: Containerization
- **Nginx**: Production web server

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

*Note: contentEditable has some inconsistencies across browsers. Tested primarily on Chrome and Firefox.*

## Performance Considerations

- **Throttled onChange**: Prevents excessive parent re-renders (300ms throttle)
- **Memoization**: Toolbar buttons memoized with `useCallback`
- **History Limit**: Maximum 50 history entries to prevent memory issues
- **Optimized Re-renders**: Context API prevents unnecessary component updates
- **Lazy Loading**: Ready for code splitting if needed

## Error Handling

The editor includes a React Error Boundary that:
- Catches JavaScript errors in the component tree
- Displays user-friendly error message
- Provides error details for debugging
- Offers "Try Again" button to reset state

## Future Enhancements

Potential features for future versions:
- [ ] Lists (ordered/unordered)
- [ ] Links and images
- [ ] Text alignment options
- [ ] Font size and color pickers
- [ ] Markdown support
- [ ] Collaborative editing (real-time)
- [ ] Export to PDF/DOCX
- [ ] Plugin system

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Write tests for new features
- Update documentation
- Ensure accessibility compliance
- Test across browsers

## Troubleshooting

### Common Issues

**Issue**: Editor not updating on content change
- **Solution**: Ensure `onChange` prop is provided and not causing errors

**Issue**: Undo/Redo not working
- **Solution**: Check browser console for errors. Ensure contentEditable is focused

**Issue**: Styles not applying
- **Solution**: Verify `document.execCommand` is available (not in strict mode)

**Issue**: Tests failing
- **Solution**: Run `npm install` to ensure all dependencies are installed

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- React team for the excellent framework
- Vite for the fast build tooling
- Testing Library for great testing utilities
- All contributors and users

## Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ using React and modern web technologies**

