import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Progress } from './Progress';
import { useNavigation } from '../../navigation/NavigationProvider';
import { useProgressTracking } from '../../navigation/ProgressTracker';
import { useUserInteractionAnalytics } from '../../navigation/UserInteractionAnalytics';

export interface Step {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  progress: number;
  priority: 'low' | 'medium' | 'high';
  dependencies?: string[];
  route?: string;
  actions?: {
    label: string;
    onClick: () => void;
  }[];
  helpContent?: {
    tips: string[];
    examples: string[];
    videoUrl?: string;
  };
}

interface NextStepsProps {
  steps: Step[];
  onStepComplete: (stepId: string) => void;
  onStepStart: (stepId: string) => void;
  className?: string;
}

export const NextSteps: React.FC<NextStepsProps> = ({
  steps,
  onStepComplete,
  onStepStart,
  className = '',
}) => {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState<string | null>(null);
  const navigation = useNavigation();
  const progressTracking = useProgressTracking();
  const analytics = useUserInteractionAnalytics();

  // Filter and sort steps
  const availableSteps = steps.filter(step => {
    if (step.status === 'completed') return false;
    if (!step.dependencies) return true;
    return step.dependencies.every(depId => 
      steps.find(s => s.id === depId)?.status === 'completed'
    );
  }).sort((a, b) => {
    const priorityScore = { high: 3, medium: 2, low: 1 };
    return priorityScore[b.priority] - priorityScore[a.priority];
  });

  const handleStepClick = async (step: Step) => {
    setExpandedStep(expandedStep === step.id ? null : step.id);

    analytics.trackInteraction('step_click', {
      elementId: step.id,
      timestamp: Date.now(),
      metadata: {
        title: step.title,
        status: step.status,
        progress: step.progress,
      },
    });

    if (step.route) {
      try {
        await navigation.navigateToStep(step.id, {
          route: step.route,
          title: step.title,
          status: step.status,
        });

        analytics.trackInteraction('navigation', {
          from: navigation.currentRoute,
          to: step.route,
          timestamp: Date.now(),
          metadata: {
            stepId: step.id,
            title: step.title,
          },
        });
      } catch (error) {
        console.error('Navigation failed:', error);
      }
    }
  };

  const handleStepStart = (stepId: string) => {
    progressTracking.updateProgress(stepId, {
      status: 'in_progress',
      progress: 0,
      metadata: {
        startedAt: Date.now(),
      },
    });

    analytics.trackInteraction('step_start', {
      elementId: stepId,
      timestamp: Date.now(),
      metadata: {
        step: steps.find(s => s.id === stepId),
      },
    });

    onStepStart(stepId);
  };

  const handleStepComplete = (stepId: string) => {
    const timestamp = Date.now();
    progressTracking.updateProgress(stepId, {
      status: 'completed',
      progress: 100,
      metadata: {
        completedAt: timestamp,
      },
    });

    analytics.trackInteraction('step_complete', {
      elementId: stepId,
      timestamp,
      metadata: {
        step: steps.find(s => s.id === stepId),
        duration: timestamp - (progressTracking.getProgress(stepId)?.metadata?.startedAt || timestamp),
      },
    });

    onStepComplete(stepId);
  };

  const handleHelpToggle = (stepId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setShowHelp(showHelp === stepId ? null : stepId);

    analytics.trackInteraction('help_toggle', {
      elementId: stepId,
      timestamp: Date.now(),
      metadata: {
        action: showHelp === stepId ? 'hide' : 'show',
        step: steps.find(s => s.id === stepId),
      },
    });
  };

  const priorityColors = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800',
  };

  // Track session
  useEffect(() => {
    analytics.startSession();
    return () => {
      analytics.endSession();
    };
  }, []);

  // Track route changes
  useEffect(() => {
    const currentRoute = navigation.currentRoute;
    const currentStep = steps.find(step => step.route === currentRoute);
    
    if (currentStep && currentStep.id !== expandedStep) {
      setExpandedStep(currentStep.id);
      analytics.trackInteraction('route_change', {
        from: navigation.previousRoute,
        to: currentRoute,
        timestamp: Date.now(),
        metadata: {
          stepId: currentStep.id,
          title: currentStep.title,
        },
      });
    }
  }, [navigation.currentRoute, steps, expandedStep]);

  // Sync progress with steps
  useEffect(() => {
    steps.forEach(step => {
      const progress = progressTracking.getProgress(step.id);
      if (!progress || progress.status !== step.status || progress.currentProgress !== step.progress) {
        progressTracking.updateProgress(step.id, {
          status: step.status,
          progress: step.progress,
        });
      }
    });
  }, [steps]);

  return (
    <div className={`space-y-4 ${className}`}>
      <h2 className="text-xl font-semibold mb-4">Next Steps</h2>
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Overall Progress: {Math.round(progressTracking.getTotalProgress())}%
          </div>
          <div className="text-sm text-gray-600">
            Completed: {progressTracking.getCompletedSteps().length} / {steps.length}
          </div>
        </div>
        <Progress
          value={progressTracking.getTotalProgress()}
          variant="primary"
          size="md"
          showValue
        />
      </div>
      <AnimatePresence>
        {availableSteps.map(step => (
          <motion.div
            key={step.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
          >
            <div
              className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                expandedStep === step.id ? 'bg-gray-50' : ''
              }`}
              onClick={() => handleStepClick(step)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{step.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[step.priority]}`}>
                      {step.priority}
                    </span>
                    {step.helpContent && (
                      <button
                        onClick={(e) => handleHelpToggle(step.id, e)}
                        className="ml-2 text-gray-400 hover:text-gray-600"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{step.description}</p>
                </div>
                <div className="ml-4 flex items-center">
                  {step.status === 'pending' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepStart(step.id);
                      }}
                      className="text-sm px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                    >
                      Start
                    </button>
                  )}
                  {step.status === 'in_progress' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepComplete(step.id);
                      }}
                      className="text-sm px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2">
                <Progress
                  value={step.progress}
                  variant={step.status === 'blocked' ? 'error' : 'primary'}
                  size="sm"
                  showValue
                />
              </div>
            </div>

            <AnimatePresence>
              {expandedStep === step.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-t border-gray-200"
                >
                  <div className="p-4 space-y-4">
                    {step.actions && (
                      <div className="flex flex-wrap gap-2">
                        {step.actions.map((action, index) => (
                          <button
                            key={index}
                            onClick={(e) => {
                              e.stopPropagation();
                              action.onClick();
                            }}
                            className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {showHelp === step.id && step.helpContent && (
                      <div className="mt-4 bg-blue-50 p-4 rounded-md">
                        {step.helpContent.tips.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Tips</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {step.helpContent.tips.map((tip, index) => (
                                <li key={index} className="text-sm text-gray-600">{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {step.helpContent.examples.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Examples</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {step.helpContent.examples.map((example, index) => (
                                <li key={index} className="text-sm text-gray-600">{example}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {step.helpContent.videoUrl && (
                          <div>
                            <h4 className="font-medium mb-2">Video Tutorial</h4>
                            <a
                              href={step.helpContent.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-500 hover:text-blue-600"
                            >
                              Watch tutorial
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NextSteps; 