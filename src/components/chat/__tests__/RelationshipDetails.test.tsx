import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RelationshipDetails } from '../RelationshipDetails';
import { createCharacterWithRelationships, createTestRelationship } from '../../../tests/utils/relationshipHelpers';

describe('RelationshipDetails', () => {
    const source = createCharacterWithRelationships('char1', []);
    const target = createCharacterWithRelationships('char2', []);
    const relationship = createTestRelationship('char1', 'char2', 'ally', 0.8);

    const defaultProps = {
        source,
        target,
        relationship,
        onClose: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders relationship details correctly', () => {
        render(<RelationshipDetails {...defaultProps} />);
        
        expect(screen.getByText(source.name)).toBeInTheDocument();
        expect(screen.getByText(target.name)).toBeInTheDocument();
        expect(screen.getByText(relationship.type)).toBeInTheDocument();
        expect(screen.getByText('Strength: 80%')).toBeInTheDocument();
    });

    it('displays relationship description when available', () => {
        render(<RelationshipDetails {...defaultProps} />);
        expect(screen.getByText(relationship.description)).toBeInTheDocument();
    });

    it('calls onClose when close button is clicked', () => {
        render(<RelationshipDetails {...defaultProps} />);
        
        const closeButton = screen.getByLabelText('Close details');
        fireEvent.click(closeButton);
        
        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it('does not render close button when onClose is not provided', () => {
        const { onClose, ...propsWithoutClose } = defaultProps;
        render(<RelationshipDetails {...propsWithoutClose} />);
        
        expect(screen.queryByLabelText('Close details')).not.toBeInTheDocument();
    });
}); 