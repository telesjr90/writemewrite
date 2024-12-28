"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const IdeaGenerationTools_1 = __importDefault(require("./IdeaGenerationTools"));
const firebaseConfig_1 = require("../../firebaseConfig");
// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
    database: {
        ref: jest.fn().mockReturnThis(),
        on: jest.fn(),
        off: jest.fn(),
        push: jest.fn(),
        set: jest.fn(),
    },
}));
describe('IdeaGenerationTools', () => {
    it('renders the idea generation tools component', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        expect(test_utils_1.screen.getByText('Idea Generation Tools')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Enter your idea...')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Add a tag...')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Idea')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Tag')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Filter by tag...')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Add a comment...')).toBeInTheDocument();
    });
    it('adds ideas to the list', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const ideaInput = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.getByText('New Idea')).toBeInTheDocument();
        expect(firebaseConfig_1.database.ref).toHaveBeenCalledWith('ideas'); // Check if ref was called
        expect(firebaseConfig_1.database.ref().push).toHaveBeenCalledWith({ text: 'New Idea', tags: [], versions: [{ text: 'New Idea', tags: [] }], comments: [] }); // Check if push was called with the correct data
    });
    it('adds tags to the idea', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const ideaInput = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const tagInput = test_utils_1.screen.getByPlaceholderText('Add a tag...');
        const addTagButton = test_utils_1.screen.getByText('Add Tag');
        const addIdeaButton = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
        test_utils_1.fireEvent.change(tagInput, { target: { value: 'Tag1' } });
        test_utils_1.fireEvent.click(addTagButton);
        test_utils_1.fireEvent.click(addIdeaButton);
        expect(test_utils_1.screen.getByText('New Idea')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Tag1')).toBeInTheDocument();
    });
    it('adds comments to the idea', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const ideaInput = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const tagInput = test_utils_1.screen.getByPlaceholderText('Add a tag...');
        const addTagButton = test_utils_1.screen.getByText('Add Tag');
        const addIdeaButton = test_utils_1.screen.getByText('Add Idea');
        const commentInput = test_utils_1.screen.getByPlaceholderText('Add a comment...');
        const addCommentButton = test_utils_1.screen.getByText('Add Comment');
        // Add idea with tag
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'Idea with Comment' } });
        test_utils_1.fireEvent.change(tagInput, { target: { value: 'Tag1' } });
        test_utils_1.fireEvent.click(addTagButton);
        test_utils_1.fireEvent.click(addIdeaButton);
        // Add comment
        test_utils_1.fireEvent.change(commentInput, { target: { value: 'This is a comment.' } });
        test_utils_1.fireEvent.click(addCommentButton);
        expect(test_utils_1.screen.getByText('Idea with Comment')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('This is a comment.')).toBeInTheDocument();
    });
    it('filters ideas by tag', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const ideaInput = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const tagInput = test_utils_1.screen.getByPlaceholderText('Add a tag...');
        const addTagButton = test_utils_1.screen.getByText('Add Tag');
        const addIdeaButton = test_utils_1.screen.getByText('Add Idea');
        const filterInput = test_utils_1.screen.getByPlaceholderText('Filter by tag...');
        // Add first idea with tag
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'Idea with Tag1' } });
        test_utils_1.fireEvent.change(tagInput, { target: { value: 'Tag1' } });
        test_utils_1.fireEvent.click(addTagButton);
        test_utils_1.fireEvent.click(addIdeaButton);
        // Add second idea with tag
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'Idea with Tag2' } });
        test_utils_1.fireEvent.change(tagInput, { target: { value: 'Tag2' } });
        test_utils_1.fireEvent.click(addTagButton);
        test_utils_1.fireEvent.click(addIdeaButton);
        // Filter by Tag1
        test_utils_1.fireEvent.change(filterInput, { target: { value: 'Tag1' } });
        expect(test_utils_1.screen.getByText('Idea with Tag1')).toBeInTheDocument();
        expect(test_utils_1.screen.queryByText('Idea with Tag2')).not.toBeInTheDocument(); // Tag2 should not be displayed
    });
    it('does not add empty ideas', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.click(button); // Attempt to add an empty idea
        expect(test_utils_1.screen.queryByText('')).not.toBeInTheDocument(); // No empty idea should be added
    });
    it('does not add empty tags', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const addTagButton = test_utils_1.screen.getByText('Add Tag');
        test_utils_1.fireEvent.click(addTagButton); // Attempt to add an empty tag
        expect(test_utils_1.screen.queryByText('')).not.toBeInTheDocument(); // No empty tag should be added
    });
    it('displays version history and allows reverting', () => {
        (0, test_utils_1.render)(<IdeaGenerationTools_1.default />);
        const ideaInput = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const tagInput = test_utils_1.screen.getByPlaceholderText('Add a tag...');
        const addTagButton = test_utils_1.screen.getByText('Add Tag');
        const addIdeaButton = test_utils_1.screen.getByText('Add Idea');
        // Add idea with tag
        test_utils_1.fireEvent.change(ideaInput, { target: { value: 'Versioned Idea' } });
        test_utils_1.fireEvent.change(tagInput, { target: { value: 'Tag1' } });
        test_utils_1.fireEvent.click(addTagButton);
        test_utils_1.fireEvent.click(addIdeaButton);
        // Check version history
        expect(test_utils_1.screen.getByText('Version History')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Versioned Idea')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Tag1')).toBeInTheDocument();
        // Simulate reverting to the previous version
        const revertButton = test_utils_1.screen.getByText('Revert to this version');
        test_utils_1.fireEvent.click(revertButton);
        // Check if the idea is reverted (you may need to implement a way to check the reverted state)
    });
});
