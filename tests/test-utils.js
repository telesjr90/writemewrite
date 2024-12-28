"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockAnalysisResponse = exports.createMockBeliefSystem = exports.createTestId = void 0;
exports.render = customRender;
const react_1 = require("@testing-library/react");
const Wrapper = ({ children }) => ({ children }
    < /AnalysisProvider>);
function customRender(ui, options) {
    return (0, react_1.render)(ui, { wrapper: Wrapper, ...options });
}
// Re-export everything
__exportStar(require("@testing-library/react"), exports);
// Test helpers
const createTestId = (...parts) => parts.join('-');
exports.createTestId = createTestId;
// Mock data creators
const createMockBeliefSystem = () => ({
    hierarchy: {
        core: {
            fundamentalBeliefs: [],
            weight: 0,
            stability: 0
        },
        supporting: {
            beliefs: [],
            connections: [],
            flexibility: 0
        }
    },
    networks: [],
    conflicts: [],
    values: {
        core: [],
        hierarchy: [],
        alignment: {
            beliefAlignment: 0,
            behaviorAlignment: 0,
            decisionAlignment: 0
        }
    }
});
exports.createMockBeliefSystem = createMockBeliefSystem;
// Mock service responses
exports.mockAnalysisResponse = {
    cognitive: {
        patterns: [],
        biases: [],
        heuristics: []
    }
};
