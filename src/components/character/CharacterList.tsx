import { Plus, SearchIcon } from 'lucide-react';
import React, { Component } from 'react';
import { Character } from '../../types';
import { CharacterListItem } from './CharacterListItem';

interface CharacterListProps {
  characters: Character[];
  selectedCharacterId?: string;
  onSelectCharacter: (character: Character) => void;
  onAddCharacter: () => void;
}

interface CharacterListState {
  searchQuery: string;
  filteredCharacters: Character[];
}

export class CharacterList extends Component<CharacterListProps, CharacterListState> {
  constructor(props: CharacterListProps) {
    super(props);
    this.state = {
      searchQuery: '',
      filteredCharacters: props.characters
    };
  }

  componentDidUpdate(prevProps: CharacterListProps) {
    if (prevProps.characters !== this.props.characters) {
      this.filterCharacters(this.state.searchQuery);
    }
  }

  handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    this.setState({ searchQuery: query });
    this.filterCharacters(query);
  };

  filterCharacters = (query: string) => {
    const filtered = this.props.characters.filter(character =>
      character.name.toLowerCase().includes(query.toLowerCase())
    );
    this.setState({ filteredCharacters: filtered });
  };

  render() {
    const { selectedCharacterId, onSelectCharacter, onAddCharacter } = this.props;
    const { searchQuery, filteredCharacters } = this.state;

    return (
      <div className="character-list" data-testid="character-list">
        <div className="list-header">
          <div className="search-container">
            <SearchIcon size={20} />
            <input
              type="text"
              placeholder="Search characters..."
              value={searchQuery}
              onChange={this.handleSearch}
              data-testid="character-search"
            />
          </div>
          <button
            onClick={onAddCharacter}
            className="add-button"
            data-testid="add-character-button"
            aria-label="Add new character"
          >
            <Plus size={20} />
          </button>
        </div>
        <div className="list-content">
          {filteredCharacters.length === 0 ? (
            <div className="no-characters" data-testid="no-characters">
              No characters found
            </div>
          ) : (
            filteredCharacters.map(character => (
              <CharacterListItem
                key={character.id}
                character={character}
                isSelected={character.id === selectedCharacterId}
                onClick={() => onSelectCharacter(character)}
              />
            ))
          )}
        </div>
      </div>
    );
  }
}
