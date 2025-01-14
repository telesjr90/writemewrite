import { ReactElement } from 'react';
import type { CharacterNode, CharacterArc } from './character';
import type { PlotPoint } from './plot';

export interface TestState {
  characters: CharacterNode[];
  arcs: CharacterArc[];
  plotPoints: PlotPoint[];
}

export interface CustomRenderOptions {
  initialState?: Partial<TestState>;
  wrapper?: React.ComponentType<{children: ReactElement}>;
}

export interface TestWrapperProps {
  children: ReactElement;
  initialState?: Partial<TestState>;
}

export interface TestContextValue {
  state: TestState;
  dispatch: (action: any) => void;
} 