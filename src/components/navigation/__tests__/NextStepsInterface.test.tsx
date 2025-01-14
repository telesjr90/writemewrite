import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { NextStepsInterface } from '../NextStepsInterface';
import { NavigationProvider } from '../../../providers/NavigationProvider';
import { AnalyticsProvider } from '../../../providers/AnalyticsProvider';
import navigationReducer from '../../../store/slices/navigationSlice';
import analyticsReducer from '../../../store/slices/analyticsSlice';

const createTestStore = () => {
  return configureStore({
    reducer: {
      navigation: navigationReducer,
      analytics: analyticsReducer,
    },
  });
};

const renderWithProviders = (component: React.ReactElement) => {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <NavigationProvider>
        <AnalyticsProvider>
          {component}
        </AnalyticsProvider>
      </NavigationProvider>
    </Provider>
  );
};

describe('NextStepsInterface', () => {
  it('renders progress overview section', () => {
    renderWithProviders(<NextStepsInterface />);
    expect(screen.getByText('Your Progress')).toBeInTheDocument();
    expect(screen.getByText('Completed Steps')).toBeInTheDocument();
    expect(screen.getByText('Overall Progress')).toBeInTheDocument();
    expect(screen.getByText('Estimated Time Remaining')).toBeInTheDocument();
  });

  it('displays current step when available', () => {
    const store = createTestStore();
    store.dispatch({
      type: 'navigation/addStep',
      payload: {
        id: 'step1',
        title: 'Test Step',
        description: 'Test Description',
        completed: false,
        progress: 50,
        order: 1,
      },
    });
    store.dispatch({
      type: 'navigation/setCurrentStep',
      payload: 'step1',
    });

    render(
      <Provider store={store}>
        <NavigationProvider>
          <AnalyticsProvider>
            <NextStepsInterface />
          </AnalyticsProvider>
        </NavigationProvider>
      </Provider>
    );

    expect(screen.getByText('Test Step')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('handles step completion', () => {
    const store = createTestStore();
    store.dispatch({
      type: 'navigation/addStep',
      payload: {
        id: 'step1',
        title: 'Test Step',
        description: 'Test Description',
        completed: false,
        progress: 100,
        order: 1,
      },
    });
    store.dispatch({
      type: 'navigation/setCurrentStep',
      payload: 'step1',
    });

    render(
      <Provider store={store}>
        <NavigationProvider>
          <AnalyticsProvider>
            <NextStepsInterface />
          </AnalyticsProvider>
        </NavigationProvider>
      </Provider>
    );

    const completeButton = screen.getByText('Complete Step');
    fireEvent.click(completeButton);

    const state = store.getState();
    expect(state.navigation.steps.step1.completed).toBe(true);
  });

  it('handles feedback submission', () => {
    const store = createTestStore();
    store.dispatch({
      type: 'navigation/addStep',
      payload: {
        id: 'step1',
        title: 'Test Step',
        description: 'Test Description',
        completed: false,
        progress: 50,
        order: 1,
      },
    });
    store.dispatch({
      type: 'navigation/setCurrentStep',
      payload: 'step1',
    });

    render(
      <Provider store={store}>
        <NavigationProvider>
          <AnalyticsProvider>
            <NextStepsInterface />
          </AnalyticsProvider>
        </NavigationProvider>
      </Provider>
    );

    const ratingButton = screen.getByText('5');
    fireEvent.click(ratingButton);

    const state = store.getState();
    expect(state.analytics.feedback).toHaveLength(1);
    expect(state.analytics.feedback[0].rating).toBe(5);
  });

  it('displays next steps when available', () => {
    const store = createTestStore();
    store.dispatch({
      type: 'navigation/addStep',
      payload: {
        id: 'step1',
        title: 'Current Step',
        description: 'Current Description',
        completed: false,
        progress: 50,
        order: 1,
        nextSteps: ['step2'],
      },
    });
    store.dispatch({
      type: 'navigation/addStep',
      payload: {
        id: 'step2',
        title: 'Next Step',
        description: 'Next Description',
        completed: false,
        progress: 0,
        order: 2,
      },
    });
    store.dispatch({
      type: 'navigation/setCurrentStep',
      payload: 'step1',
    });

    render(
      <Provider store={store}>
        <NavigationProvider>
          <AnalyticsProvider>
            <NextStepsInterface />
          </AnalyticsProvider>
        </NavigationProvider>
      </Provider>
    );

    expect(screen.getByText('Next Steps')).toBeInTheDocument();
    expect(screen.getByText('Next Step')).toBeInTheDocument();
  });
}); 