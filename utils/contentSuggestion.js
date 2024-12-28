"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getContentSuggestions = getContentSuggestions;
const errors_1 = require("./errors");
const api_1 = require("./api");
async function getContentSuggestions(prompt) {
    try {
        const response = await (0, api_1.makeAPICall)({
            method: 'POST',
            url: '/api/suggestions',
            data: { prompt }
        });
        const suggestions = response.data;
        // Validate and clean edges
        const validEdges = (suggestions.edges || [])
            .filter((edge) => edge.start && edge.end)
            .map((edge) => ({
            start: edge.start,
            end: edge.end,
            type: edge.type
        }));
        return {
            nodes: suggestions.nodes || [],
            edges: validEdges
        };
    }
    catch (error) {
        throw new errors_1.APIError('Failed to get content suggestions', error);
    }
}
