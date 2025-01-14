import { ABTestingFramework, Experiment, Variant, ExperimentResult } from '../ABTestingFramework';

describe('ABTestingFramework', () => {
  let framework: ABTestingFramework;

  beforeEach(() => {
    framework = ABTestingFramework.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = ABTestingFramework.getInstance();
      const instance2 = ABTestingFramework.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('Experiment Management', () => {
    const testVariants: Omit<Variant, 'id'>[] = [
      {
        name: 'Control',
        description: 'Control variant',
        configuration: { showFeature: false },
        trafficAllocation: 50
      },
      {
        name: 'Treatment',
        description: 'Treatment variant',
        configuration: { showFeature: true },
        trafficAllocation: 50
      }
    ];

    it('should create experiment correctly', () => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Test Description',
        testVariants,
        ['conversion', 'engagement'],
        {
          userTypes: ['premium'],
          percentage: 50
        }
      );

      expect(experiment.id).toBeDefined();
      expect(experiment.name).toBe('Test Experiment');
      expect(experiment.status).toBe('draft');
      expect(experiment.variants).toHaveLength(2);
      expect(experiment.metrics).toContain('conversion');
      expect(experiment.targetAudience?.userTypes).toContain('premium');
    });

    it('should validate total traffic allocation', () => {
      const invalidVariants = [
        { ...testVariants[0], trafficAllocation: 60 },
        { ...testVariants[1], trafficAllocation: 60 }
      ];

      expect(() => {
        framework.createExperiment(
          'Invalid Experiment',
          'Description',
          invalidVariants,
          ['conversion']
        );
      }).toThrow('Total traffic allocation must equal 100%');
    });

    it('should update experiment correctly', () => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        testVariants,
        ['conversion']
      );

      const updatedExperiment = framework.updateExperiment(experiment.id, {
        description: 'Updated Description',
        status: 'paused'
      });

      expect(updatedExperiment.description).toBe('Updated Description');
      expect(updatedExperiment.status).toBe('paused');
      expect(updatedExperiment.updatedAt).not.toBe(experiment.updatedAt);
    });

    it('should start and stop experiment', () => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        testVariants,
        ['conversion']
      );

      const startedExperiment = framework.startExperiment(experiment.id);
      expect(startedExperiment.status).toBe('active');
      expect(startedExperiment.startDate).toBeDefined();

      const stoppedExperiment = framework.stopExperiment(experiment.id);
      expect(stoppedExperiment.status).toBe('completed');
      expect(stoppedExperiment.endDate).toBeDefined();
    });
  });

  describe('User Assignment', () => {
    let experimentId: string;

    beforeEach(() => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: { showFeature: false },
            trafficAllocation: 50
          },
          {
            name: 'Treatment',
            description: 'Treatment variant',
            configuration: { showFeature: true },
            trafficAllocation: 50
          }
        ],
        ['conversion'],
        {
          userTypes: ['premium'],
          percentage: 50
        }
      );
      experimentId = experiment.id;
      framework.startExperiment(experimentId);
    });

    it('should assign user to variant based on targeting', () => {
      const variant = framework.assignUserToVariant(
        experimentId,
        'user123',
        { type: 'premium' }
      );

      expect(variant).toBeDefined();
      if (variant) {
        expect(['Control', 'Treatment']).toContain(variant.name);
      }
    });

    it('should not assign user if targeting criteria not met', () => {
      const variant = framework.assignUserToVariant(
        experimentId,
        'user123',
        { type: 'free' }
      );

      expect(variant).toBeNull();
    });

    it('should maintain consistent assignment for same user', () => {
      const variant1 = framework.assignUserToVariant(experimentId, 'user123');
      const variant2 = framework.assignUserToVariant(experimentId, 'user123');

      expect(variant1).toBeDefined();
      expect(variant2).toBeDefined();
      expect(variant1?.id).toBe(variant2?.id);
    });
  });

  describe('Metric Tracking', () => {
    let experimentId: string;
    let userId: string;

    beforeEach(() => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: { showFeature: false },
            trafficAllocation: 100
          }
        ],
        ['conversion', 'engagement']
      );
      experimentId = experiment.id;
      userId = 'user123';
      framework.startExperiment(experimentId);
      framework.assignUserToVariant(experimentId, userId);
    });

    it('should track metrics correctly', () => {
      framework.trackMetric(experimentId, userId, {
        conversion: 1,
        engagement: 5
      });

      const analytics = framework.getExperimentAnalytics(experimentId);
      expect(analytics.totalParticipants).toBe(1);
      const variantId = framework.getUserAssignments(userId)[experimentId];
      expect(analytics.variantResults[variantId].metrics.conversion.total).toBe(1);
      expect(analytics.variantResults[variantId].metrics.engagement.total).toBe(5);
    });

    it('should throw error for unassigned user', () => {
      expect(() => {
        framework.trackMetric(experimentId, 'unassigned-user', {
          conversion: 1
        });
      }).toThrow();
    });
  });

  describe('Analytics', () => {
    let experimentId: string;

    beforeEach(() => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: { showFeature: false },
            trafficAllocation: 50
          },
          {
            name: 'Treatment',
            description: 'Treatment variant',
            configuration: { showFeature: true },
            trafficAllocation: 50
          }
        ],
        ['conversion']
      );
      experimentId = experiment.id;
      framework.startExperiment(experimentId);

      // Add test data
      ['user1', 'user2', 'user3', 'user4'].forEach(userId => {
        const variant = framework.assignUserToVariant(experimentId, userId);
        if (variant) {
          framework.trackMetric(experimentId, userId, {
            conversion: variant.name === 'Treatment' ? 1 : 0
          });
        }
      });

      framework.stopExperiment(experimentId);
    });

    it('should calculate analytics correctly', () => {
      const analytics = framework.getExperimentAnalytics(experimentId);

      expect(analytics.totalParticipants).toBeGreaterThan(0);
      expect(Object.keys(analytics.variantResults)).toHaveLength(2);

      Object.values(analytics.variantResults).forEach(result => {
        expect(result.participants).toBeGreaterThan(0);
        expect(result.metrics.conversion).toBeDefined();
        expect(result.conversionRate).toBeGreaterThanOrEqual(0);
      });
    });

    it('should determine winner when there is significant improvement', () => {
      // Add more data to make the results statistically significant
      for (let i = 0; i < 100; i++) {
        const userId = `user${i + 5}`;
        const variant = framework.assignUserToVariant(experimentId, userId);
        if (variant) {
          framework.trackMetric(experimentId, userId, {
            conversion: variant.name === 'Treatment' ? 1 : 0
          });
        }
      }

      const analytics = framework.getExperimentAnalytics(experimentId);
      expect(analytics.winner).toBeDefined();
      if (analytics.winner) {
        expect(analytics.winner.improvement).toBeGreaterThan(0);
        expect(analytics.winner.confidenceLevel).toBeGreaterThan(0.95);
      }
    });
  });

  describe('Event Emission', () => {
    it('should emit events for experiment operations', (done) => {
      framework.once('experimentCreated', (experiment: Experiment) => {
        expect(experiment.name).toBe('Test Experiment');
        done();
      });

      framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: {},
            trafficAllocation: 100
          }
        ],
        ['conversion']
      );
    });

    it('should emit events for user assignment', (done) => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: {},
            trafficAllocation: 100
          }
        ],
        ['conversion']
      );
      framework.startExperiment(experiment.id);

      framework.once('userAssigned', (assignment) => {
        expect(assignment.experimentId).toBe(experiment.id);
        expect(assignment.userId).toBe('user123');
        done();
      });

      framework.assignUserToVariant(experiment.id, 'user123');
    });

    it('should emit events for metric tracking', (done) => {
      const experiment = framework.createExperiment(
        'Test Experiment',
        'Description',
        [
          {
            name: 'Control',
            description: 'Control variant',
            configuration: {},
            trafficAllocation: 100
          }
        ],
        ['conversion']
      );
      framework.startExperiment(experiment.id);
      const variant = framework.assignUserToVariant(experiment.id, 'user123');

      framework.once('metricTracked', (result: ExperimentResult) => {
        expect(result.experimentId).toBe(experiment.id);
        expect(result.userId).toBe('user123');
        expect(result.metrics.conversion).toBe(1);
        done();
      });

      framework.trackMetric(experiment.id, 'user123', { conversion: 1 });
    });
  });
}); 