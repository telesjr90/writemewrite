import React from 'react';
import { render } from '../../types/test-utils';
import LayeredNarrativeGraph from './LayeredNarrativeGraph';

describe('LayeredNarrativeGraph', () => {
    it('renders plotlines, themes, and character arcs', () => {
        const plotlines = [{ title: 'Plotline 1' }, { title: 'Plotline 2' }];
        const themes = [{ name: 'Theme 1' }, { name: 'Theme 2' }];
        const characterArcs = [{ name: 'Character Arc 1' }, { name: 'Character Arc 2' }];

        const { container } = render(
            <LayeredNarrativeGraph plotlines={plotlines} themes={themes} characterArcs={characterArcs} />
        );

        expect(container.querySelectorAll('rect').length).toBe(plotlines.length);
        expect(container.querySelectorAll('circle').length).toBe(themes.length);
        expect(container.querySelectorAll('line').length).toBe(characterArcs.length);
    });
}); 