import { renderHook, act } from '@testing-library/react-hooks';
import { useCharacterVisualization } from '../useCharacterVisualization';
import { createCharacterWithRelationships } from '../../tests/utils/relationshipHelpers';

describe('useCharacterVisualization', () => {
    const mockCharacter1 = createCharacterWithRelationships('char1', []);
    const mockCharacter2 = createCharacterWithRelationships('char2', []);

    it('initializes with null selections', () => {
        const { result } = renderHook(() => useCharacterVisualization());
        
        expect(result.current.selectedCharacter).toBeNull();
        expect(result.current.selectedRelationship).toBeNull();
    });

    it('selects a character', () => {
        const { result } = renderHook(() => useCharacterVisualization());
        
        act(() => {
            result.current.selectCharacter(mockCharacter1);
        });
        
        expect(result.current.selectedCharacter).toBe(mockCharacter1);
        expect(result.current.selectedRelationship).toBeNull();
    });

    it('selects a relationship', () => {
        const { result } = renderHook(() => useCharacterVisualization());
        
        act(() => {
            result.current.selectRelationship(mockCharacter1, mockCharacter2);
        });
        
        expect(result.current.selectedCharacter).toBeNull();
        expect(result.current.selectedRelationship).toEqual({
            source: mockCharacter1,
            target: mockCharacter2
        });
    });

    it('clears selection', () => {
        const { result } = renderHook(() => useCharacterVisualization());
        
        act(() => {
            result.current.selectCharacter(mockCharacter1);
        });
        
        act(() => {
            result.current.clearSelection();
        });
        
        expect(result.current.selectedCharacter).toBeNull();
        expect(result.current.selectedRelationship).toBeNull();
    });

    it('selecting a character clears relationship selection', () => {
        const { result } = renderHook(() => useCharacterVisualization());
        
        act(() => {
            result.current.selectRelationship(mockCharacter1, mockCharacter2);
        });
        
        act(() => {
            result.current.selectCharacter(mockCharacter1);
        });
        
        expect(result.current.selectedCharacter).toBe(mockCharacter1);
        expect(result.current.selectedRelationship).toBeNull();
    });
}); 