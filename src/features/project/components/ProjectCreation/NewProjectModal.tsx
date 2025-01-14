import { Add, Create } from '@mui/icons-material';
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { ProjectData, ProjectMetadata } from '../../types';
import styles from './NewProjectModal.module.scss';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (project: ProjectData) => Promise<void>;
  availableGenres?: string[];
}

const PROJECT_TYPES = [
  { value: 'novel', label: 'Novel' },
  { value: 'short_story', label: 'Short Story' },
  { value: 'screenplay', label: 'Screenplay' },
];

const TARGET_AUDIENCES = [
  { value: 'children', label: 'Children' },
  { value: 'middle_grade', label: 'Middle Grade' },
  { value: 'young_adult', label: 'Young Adult' },
  { value: 'adult', label: 'Adult' },
];

const EXPORT_FORMATS = [
  { value: 'pdf', label: 'PDF' },
  { value: 'docx', label: 'Microsoft Word' },
  { value: 'epub', label: 'EPUB' },
];

const INITIAL_PROJECT_DATA: ProjectData = {
  name: '',
  synopsis: '',
  metadata: {
    type: 'novel',
    genre: '',
    targetAudience: '',
    exportPreferences: {
      format: 'pdf',
      includeNotes: true,
      includeMeta: true,
    },
  },
};

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  availableGenres = [],
}) => {
  const [formData, setFormData] = useState<ProjectData>(INITIAL_PROJECT_DATA);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<string, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    }

    if (!formData.synopsis.trim()) {
      newErrors.synopsis = 'Synopsis is required';
    }

    if (!formData.metadata.type) {
      newErrors.type = 'Project type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      await onSubmit(formData);
      setFormData(INITIAL_PROJECT_DATA);
      onClose();
    } catch (error) {
      console.error('Failed to create project:', error);
      setErrors(prev => ({
        ...prev,
        submit: 'Failed to create project. Please try again.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (
    field: keyof ProjectData | keyof ProjectMetadata,
    value: string
  ) => {
    if (field in formData) {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          [field]: value,
        },
      }));
    }

    // Clear error when field is edited
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const handleExportPreferenceChange = (
    field: keyof ProjectMetadata['exportPreferences'],
    value: string | boolean
  ) => {
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        exportPreferences: {
          ...prev.metadata.exportPreferences,
          [field]: value,
        },
      },
    }));
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
      <DialogContent className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <Create />
          <Typography variant="h6">Create New Project</Typography>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <TextField
            label="Project Name"
            value={formData.name}
            onChange={e => handleInputChange('name', e.target.value)}
            error={!!errors.name}
            helperText={errors.name}
            required
            fullWidth
          />

          <TextField
            label="Synopsis"
            value={formData.synopsis}
            onChange={e => handleInputChange('synopsis', e.target.value)}
            error={!!errors.synopsis}
            helperText={errors.synopsis}
            multiline
            rows={4}
            required
            fullWidth
          />

          <div className={styles.formGroup}>
            <FormControl required error={!!errors.type} fullWidth>
              <InputLabel>Project Type</InputLabel>
              <Select
                value={formData.metadata.type}
                label="Project Type"
                onChange={e => handleInputChange('type', e.target.value)}
              >
                {PROJECT_TYPES.map(type => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.type && (
                <FormHelperText error>{errors.type}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Genre</InputLabel>
              <Select
                value={formData.metadata.genre}
                label="Genre"
                onChange={e => handleInputChange('genre', e.target.value)}
              >
                <MenuItem value="">Select Genre</MenuItem>
                {availableGenres.map(genre => (
                  <MenuItem key={genre} value={genre}>
                    {genre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Target Audience</InputLabel>
              <Select
                value={formData.metadata.targetAudience}
                label="Target Audience"
                onChange={e =>
                  handleInputChange('targetAudience', e.target.value)
                }
              >
                <MenuItem value="">Select Target Audience</MenuItem>
                {TARGET_AUDIENCES.map(audience => (
                  <MenuItem key={audience.value} value={audience.value}>
                    {audience.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <FormControl fullWidth>
            <InputLabel>Export Format</InputLabel>
            <Select
              value={formData.metadata.exportPreferences.format}
              label="Export Format"
              onChange={e =>
                handleExportPreferenceChange('format', e.target.value)
              }
            >
              {EXPORT_FORMATS.map(format => (
                <MenuItem key={format.value} value={format.value}>
                  {format.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <div className={styles.checkboxGroup}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.metadata.exportPreferences.includeNotes}
                  onChange={e =>
                    handleExportPreferenceChange(
                      'includeNotes',
                      e.target.checked
                    )
                  }
                />
              }
              label="Include Notes"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.metadata.exportPreferences.includeMeta}
                  onChange={e =>
                    handleExportPreferenceChange(
                      'includeMeta',
                      e.target.checked
                    )
                  }
                />
              }
              label="Include Metadata"
            />
          </div>

          {errors.submit && (
            <Typography color="error" variant="body2">
              {errors.submit}
            </Typography>
          )}

          <div className={styles.actions}>
            <Button onClick={onClose}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={<Add />}
            >
              Create Project
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
