import { DramaticaDomain } from './structure';

export interface Throughline {
    type: 'Overall' | 'Main' | 'Impact' | 'Relationship';
    domain: DramaticaDomain;
    concern: string;
    issue: string;
    problem: string;
    solution: string;
    symptoms: string[];
    response: string[];
}

export interface ThroughlineMapping {
    overall: Throughline;
    main: Throughline;
    impact: Throughline;
    relationship: Throughline;
} 