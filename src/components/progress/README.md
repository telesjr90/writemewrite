# Progress Components

A collection of progress indicator components built with React, TypeScript, and Framer Motion.

## Components

### LinearProgress

A horizontal progress bar with customizable appearance and animations.

```tsx
import { LinearProgress } from './components/progress';

<LinearProgress
  progress={75}
  height={4}
  color="#4F46E5"
  backgroundColor="#E5E7EB"
  animated={true}
  label="Loading..."
  showPercentage={true}
  className="my-4"
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| progress | number | required | Progress value (0-100) |
| height | number | 4 | Height of the progress bar in pixels |
| color | string | '#4F46E5' | Color of the progress bar |
| backgroundColor | string | '#E5E7EB' | Background color |
| animated | boolean | true | Enable/disable animations |
| label | string | undefined | Optional label text |
| showPercentage | boolean | false | Show percentage value |
| className | string | '' | Additional CSS classes |

### CircularProgress

A circular progress indicator with SVG-based animation.

```tsx
import { CircularProgress } from './components/progress';

<CircularProgress
  progress={75}
  size={40}
  strokeWidth={4}
  color="#4F46E5"
  backgroundColor="#E5E7EB"
  animated={true}
  label="Loading..."
  showPercentage={true}
  className="my-4"
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| progress | number | required | Progress value (0-100) |
| size | number | 40 | Size of the circle in pixels |
| strokeWidth | number | 4 | Width of the progress stroke |
| color | string | '#4F46E5' | Color of the progress circle |
| backgroundColor | string | '#E5E7EB' | Background color |
| animated | boolean | true | Enable/disable animations |
| label | string | undefined | Optional label text |
| showPercentage | boolean | false | Show percentage value |
| className | string | '' | Additional CSS classes |

### StepsProgress

A multi-step progress indicator with support for both horizontal and vertical orientations.

```tsx
import { StepsProgress } from './components/progress';

const steps = [
  { label: 'Step 1', description: 'First step', status: 'completed' },
  { label: 'Step 2', description: 'Current step', status: 'current' },
  { label: 'Step 3', description: 'Next step', status: 'upcoming' },
];

<StepsProgress
  steps={steps}
  orientation="horizontal"
  className="my-4"
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| steps | Step[] | required | Array of step objects |
| orientation | 'horizontal' \| 'vertical' | 'horizontal' | Layout orientation |
| className | string | '' | Additional CSS classes |

#### Step Interface

```tsx
interface Step {
  label: string;
  description?: string;
  status: 'completed' | 'current' | 'upcoming';
}
```

### CountdownProgress

A circular countdown timer with play/pause functionality.

```tsx
import { CountdownProgress } from './components/progress';

<CountdownProgress
  duration={60}
  onComplete={() => console.log('Countdown complete')}
  size={60}
  strokeWidth={4}
  color="#4F46E5"
  backgroundColor="#E5E7EB"
  showRemainingTime={true}
  className="my-4"
  autoStart={true}
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| duration | number | required | Duration in seconds |
| onComplete | () => void | undefined | Callback when countdown ends |
| size | number | 60 | Size of the circle in pixels |
| strokeWidth | number | 4 | Width of the progress stroke |
| color | string | '#4F46E5' | Color of the progress circle |
| backgroundColor | string | '#E5E7EB' | Background color |
| showRemainingTime | boolean | true | Show remaining time |
| className | string | '' | Additional CSS classes |
| autoStart | boolean | true | Start countdown automatically |

## Accessibility

All progress components are built with accessibility in mind:
- Proper ARIA attributes
- Keyboard navigation support
- Screen reader friendly
- Color contrast compliance

## Animation

Animations are powered by Framer Motion and can be disabled via props when needed.

## Testing

Each component comes with comprehensive test coverage using Jest and React Testing Library. 