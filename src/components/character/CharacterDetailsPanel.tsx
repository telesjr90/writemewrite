import { Component } from 'react';
import { CharacterNode, CharacterArc } from '../../types/character';
import { Edit2, Save, X } from 'lucide-react';
import type { SelectEvent, InputEvent, TextAreaEvent } from '../../types/events';

interface CharacterDetailsPanelProps {
  character: CharacterNode;
  arc: CharacterArc;
  onUpdate: (updatedCharacter: CharacterNode, updatedArc: CharacterArc) => void;
}

interface CharacterDetailsPanelState {
  isEditing: boolean;
  editedCharacter: CharacterNode;
  editedArc: CharacterArc;
}

export class CharacterDetailsPanel extends Component<
  CharacterDetailsPanelProps,
  CharacterDetailsPanelState
> {
  constructor(props: CharacterDetailsPanelProps) {
    super(props);
    this.state = {
      isEditing: false,
      editedCharacter: props.character,
      editedArc: props.arc
    };
  }

  handleSave = () => {
    this.props.onUpdate(this.state.editedCharacter, this.state.editedArc);
    this.setState({ isEditing: false });
  };

  handleTypeChange = (e: SelectEvent) => {
    this.setState({
      editedCharacter: {
        ...this.state.editedCharacter,
        type: e.target.value as 'major' | 'minor' | 'background'
      }
    });
  };

  handleDescriptionChange = (e: TextAreaEvent) => {
    this.setState({
      editedCharacter: {
        ...this.state.editedCharacter,
        description: e.target.value
      }
    });
  };

  handleTraitNameChange = (index: number, e: InputEvent) => {
    const newTraits = [...this.state.editedArc.traits];
    newTraits[index] = { ...newTraits[index], name: e.target.value };
    this.setState({
      editedArc: { ...this.state.editedArc, traits: newTraits }
    });
  };

  render() {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">{this.props.character.name}</h3>
          <button
            onClick={() => this.setState({ isEditing: !this.state.isEditing })}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            {this.state.isEditing ? <X className="h-5 w-5" /> : <Edit2 className="h-5 w-5" />}
          </button>
        </div>

        <div className="space-y-4">
          {/* Character Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Type</label>
            {this.state.isEditing ? (
              <select
                value={this.state.editedCharacter.type}
                onChange={this.handleTypeChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              >
                <option value="major">Major</option>
                <option value="minor">Minor</option>
                <option value="background">Background</option>
              </select>
            ) : (
              <p className="mt-1 text-gray-900 capitalize">{this.props.character.type}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            {this.state.isEditing ? (
              <textarea
                value={this.state.editedCharacter.description}
                onChange={this.handleDescriptionChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                rows={3}
              />
            ) : (
              <p className="mt-1 text-gray-900">{this.props.character.description}</p>
            )}
          </div>

          {/* Character Traits */}
          <div>
            <h4 className="font-medium text-gray-900">Character Traits</h4>
            <div className="mt-2 space-y-2">
              {this.state.editedArc.traits.map((trait, index) => (
                <div key={trait.name} className="flex items-center gap-4">
                  {this.state.isEditing ? (
                    <>
                      <input
                        value={trait.name}
                        onChange={(e) => this.handleTraitNameChange(index, e)}
                        className="block w-32 rounded-md border-gray-300 shadow-sm"
                      />
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={trait.initialValue}
                        onChange={(e) => {
                          const newTraits = [...this.state.editedArc.traits];
                          newTraits[index] = { ...trait, initialValue: Number(e.target.value) };
                          this.setState({
                            editedArc: { ...this.state.editedArc, traits: newTraits }
                          });
                        }}
                        className="block w-20 rounded-md border-gray-300 shadow-sm"
                      />
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={trait.finalValue}
                        onChange={(e) => {
                          const newTraits = [...this.state.editedArc.traits];
                          newTraits[index] = { ...trait, finalValue: Number(e.target.value) };
                          this.setState({
                            editedArc: { ...this.state.editedArc, traits: newTraits }
                          });
                        }}
                        className="block w-20 rounded-md border-gray-300 shadow-sm"
                      />
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="w-32">{trait.name}</span>
                      <span className="text-gray-500">
                        {trait.initialValue} → {trait.finalValue}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {this.state.isEditing && (
            <div className="flex justify-end gap-2">
              <button
                onClick={() => this.setState({ isEditing: false })}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={this.handleSave}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
} 