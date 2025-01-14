# Feature Modules

This directory contains the application's feature modules, each organized around a specific domain of functionality.

## Directory Structure

```
/features/
├── analysis/           # Text and story analysis features
│   ├── components/    # Analysis-specific components
│   ├── hooks/        # Custom hooks for analysis
│   ├── store/        # State management for analysis
│   ├── types/        # TypeScript types and interfaces
│   └── utils/        # Analysis-specific utilities
│
├── shared/            # Shared functionality across features
│   ├── components/    # Common UI components
│   ├── hooks/        # Shared custom hooks
│   ├── store/        # Global state management
│   │   ├── monitoring/    # Application monitoring
│   │   ├── performance/   # Performance tracking
│   │   ├── security/      # Security state
│   │   ├── state/         # Core application state
│   │   └── visualization/ # Visualization state
│   ├── types/        # Shared TypeScript types
│   └── utils/        # Common utilities
│
├── project/           # Project management features
├── progress/          # Progress tracking features
├── editor/           # Text editor features
├── auth/             # Authentication features
├── collaboration/    # Collaboration features
└── template/         # Template management features
```

## Feature Module Structure

Each feature module follows a consistent structure:

- `components/` - React components specific to the feature
- `hooks/` - Custom React hooks
- `store/` - State management (slices, selectors, actions)
- `types/` - TypeScript types and interfaces
- `utils/` - Helper functions and utilities
- `index.ts` - Public API exports

## Guidelines

1. Keep features isolated and independent
2. Share common functionality through the shared module
3. Follow the established directory structure
4. Export public API through index.ts
5. Maintain proper TypeScript types
6. Include feature-specific tests

## Adding New Features

1. Create a new directory following the structure above
2. Implement required functionality
3. Add proper documentation
4. Include comprehensive tests
5. Update this README if needed
