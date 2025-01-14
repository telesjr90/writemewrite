# Layout Components

A collection of foundational layout components for building responsive and flexible user interfaces.

## Components

### Box

The `Box` component is a basic building block for layouts. It provides a simple way to apply spacing, colors, borders, and other common styles.

```tsx
import { Box } from './components/layout';

<Box m="lg" p="md" bg="#f0f0f0">
  Content
</Box>
```

### Container

The `Container` component is used to constrain content width and provide consistent padding.

```tsx
import { Container } from './components/layout';

<Container maxWidth="md" padding="lg">
  Content
</Container>
```

### Grid

The `Grid` component provides a responsive grid layout system using CSS Grid.

```tsx
import { Grid } from './components/layout';

<Grid columns={{ base: 1, md: 2, lg: 3 }} gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Grid>
```

### Flex

The `Flex` component provides a flexible layout system using CSS Flexbox.

```tsx
import { Flex } from './components/layout';

<Flex direction="row" justify="space-between" align="center" gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Flex>
```

## Features

- TypeScript support with comprehensive type definitions
- Responsive props for different screen sizes
- Integration with theme system
- Accessibility-first design
- Comprehensive test coverage
- Storybook documentation with examples

## Development

### Testing

Run tests:
```bash
npm test
```

### Storybook

View component documentation and examples:
```bash
npm run storybook
```

## Contributing

1. Follow the established patterns for component implementation
2. Write comprehensive tests
3. Add Storybook stories for new components
4. Update documentation as needed 