# Writing Assistant Application

A powerful, local-first writing assistant application designed for single users, featuring advanced text analysis capabilities, character network visualization, and theme detection. The app provides real-time feedback on literary elements and story structure while maintaining complete privacy through local processing.

## Core Features

- **Advanced Text Editor**

  - Monaco Editor integration for powerful text editing
  - Syntax highlighting and code folding
  - Large document support with segmentation
  - Auto-save functionality

- **Text Analysis**

  - Character detection and relationship mapping
  - Theme analysis and pattern recognition
  - Plot structure visualization
  - Writing style metrics

- **Local-First Architecture**
  - IndexedDB for document storage
  - Offline-first functionality
  - Local LLM integration via Ollama
  - Zero external API dependencies

## Tech Stack

### Frontend

- **Core**: React 18.2.0 + Vite
- **Editor**: Monaco Editor
- **State Management**:
  - Recoil for global state
  - Redux Toolkit for complex state flows
  - Zustand for local state

### UI Components

- **Primary UI**: Novo Elements
- **Additional UI Frameworks**:
  - Material-UI (MUI) components
  - Emotion for styled components
  - TailwindCSS for utility classes

### Data Visualization

- Chart.js + React-ChartJS-2
- D3.js for complex visualizations
- Recharts for statistical charts
- Vis.js for network graphs

### Natural Language Processing

- Stanza for linguistic analysis
- AllenNLP for coreference resolution
- Flair for named entity recognition
- Ollama for local LLM inference

### Storage & State

- IndexedDB for document persistence
- WebSocket for real-time updates
- Redis for caching (optional)

### Testing & Quality

- **Unit/Integration Testing**:

  - Vitest as primary test runner
  - Testing Library for component testing
  - Vitest-axe for accessibility testing
  - MSW for API mocking

- **End-to-End Testing**:

  - Playwright for cross-browser testing
  - Visual regression testing
  - Network interception
  - Accessibility automation

- **Test Organization**:
  ```
  /__tests__/
  ├── unit/           # Unit tests
  ├── integration/    # Integration tests
  ├── e2e/           # End-to-end tests
  ├── utils/         # Test utilities
  └── fixtures/      # Test data
  ```

### Development Tools

- TypeScript 5.3.0
- ESLint + Prettier
- Sass for advanced styling
- PostCSS + Autoprefixer

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing

### Unit and Integration Tests

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:coverage
```

View tests in UI mode:

```bash
npm run test:ui
```

### End-to-End Tests

Run e2e tests:

```bash
npm run test:e2e
```

### Test Coverage Requirements

- Global coverage thresholds:

  - Branches: 90%
  - Functions: 90%
  - Lines: 90%
  - Statements: 90%

- Feature-specific thresholds for analysis:
  - Branches: 95%
  - Functions: 95%
  - Lines: 95%
  - Statements: 95%

## Development

### Code Style

- ESLint for linting
- Prettier for code formatting
- TypeScript for type checking

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Run Prettier
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
  ├── components/       # Shared components
  │   ├── editor/      # Monaco editor integration
  │   ├── analysis/    # Analysis components
  │   └── viz/         # Visualization components
  ├── features/        # Feature-based modules
  ├── hooks/           # Custom React hooks
  ├── services/        # API and external services
  │   ├── nlp/         # NLP processing
  │   ├── storage/     # IndexedDB handlers
  │   └── llm/         # Ollama integration
  ├── store/           # State management
  ├── types/           # TypeScript types
  ├── utils/           # Utility functions
  └── __tests__/       # Test files and utilities
```

## Performance Considerations

- Document segmentation at 10k words
- Incremental analysis updates
- IndexedDB for large document handling
- WebWorkers for heavy computations

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and ensure coverage requirements are met
4. Submit a pull request

## License

MIT
