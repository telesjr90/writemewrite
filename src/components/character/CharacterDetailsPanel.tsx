import { Save, X } from 'lucide-react';
import { Component } from 'react';
import { Character } from '../../types';

interface CharacterDetailsPanelProps {
  character: Character;
  onSave: (character: Character) => void;
  onClose: () => void;
}

interface CharacterDetailsPanelState {
  editedCharacter: Character;
  isDirty: boolean;
}

export class CharacterDetailsPanel extends Component<CharacterDetailsPanelProps, CharacterDetailsPanelState> {
  constructor(props: CharacterDetailsPanelProps) {
    super(props);
    this.state = {
      editedCharacter: { ...props.character },
      isDirty: false
    };
  }

  handleSave = () => {
    this.props.onSave(this.state.editedCharacter);
    this.setState({ isDirty: false });
  };

  handleChange = (field: keyof Character, value: string) => {
    this.setState(prevState => ({
      editedCharacter: {
        ...prevState.editedCharacter,
        [field]: value
      },
      isDirty: true
    }));
  };

  render() {
    const { editedCharacter, isDirty } = this.state;
    const { onClose } = this.props;

    return (
      <div className="character-details-panel" data-testid="character-details-panel">
        <div className="panel-header">
          <h2>Character Details</h2>
          <div className="panel-actions">
            <button
              onClick={this.handleSave}
              disabled={!isDirty}
              data-testid="save-button"
              aria-label="Save changes"
            >
              <Save size={20} />
            </button>
            <button
              onClick={onClose}
              data-testid="close-button"
              aria-label="Close panel"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="panel-content">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={editedCharacter.name}
              onChange={e => this.handleChange('name', e.target.value)}
              data-testid="name-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={editedCharacter.description}
              onChange={e => this.handleChange('description', e.target.value)}
              data-testid="description-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="role">Role</label>
            <input
              id="role"
              type="text"
              value={editedCharacter.role}
              onChange={e => this.handleChange('role', e.target.value)}
              data-testid="role-input"
            />
          </div>
        </div>
      </div>
    );
  }
}
