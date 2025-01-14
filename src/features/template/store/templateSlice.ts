import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../../store/types';
import { TemplateItem, TemplateState } from '../types';

const initialState: TemplateState = {
  items: [],
  selectedId: null,
  loading: false,
  error: null,
};

export const templateSlice = createSlice({
  name: 'template',
  initialState,
  reducers: {
    setTemplateLoading: (
      state: TemplateState,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },
    setTemplateError: (
      state: TemplateState,
      action: PayloadAction<Error | null>
    ) => {
      state.error = action.payload;
    },
    setTemplateItems: (
      state: TemplateState,
      action: PayloadAction<TemplateItem[]>
    ) => {
      state.items = action.payload;
    },
    setTemplateItem: (
      state: TemplateState,
      action: PayloadAction<TemplateItem>
    ) => {
      const index = state.items.findIndex(
        (item: TemplateItem) => item.id === action.payload.id
      );
      if (index !== -1) {
        state.items[index] = action.payload;
      } else {
        state.items.push(action.payload);
      }
    },
    removeTemplateItem: (
      state: TemplateState,
      action: PayloadAction<string>
    ) => {
      state.items = state.items.filter(
        (item: TemplateItem) => item.id !== action.payload
      );
    },
    setSelectedTemplateId: (
      state: TemplateState,
      action: PayloadAction<string | null>
    ) => {
      state.selectedId = action.payload;
    },
    clearTemplateState: () => initialState,
  },
});

// Actions
export const templateActions = templateSlice.actions;

// Selectors
const selectTemplateState = (state: RootState): TemplateState => state.template;

export const templateSelectors = {
  selectAllTemplates: createSelector(
    selectTemplateState,
    (state: TemplateState) => state.items
  ),
  selectTemplateById: (id: string) =>
    createSelector(selectTemplateState, (state: TemplateState) =>
      state.items.find((item: TemplateItem) => item.id === id)
    ),
  selectSelectedTemplate: createSelector(
    selectTemplateState,
    (state: TemplateState) =>
      state.items.find((item: TemplateItem) => item.id === state.selectedId)
  ),
  selectIsTemplateLoading: createSelector(
    selectTemplateState,
    (state: TemplateState) => state.loading
  ),
  selectTemplateError: createSelector(
    selectTemplateState,
    (state: TemplateState) => state.error
  ),
};

// Reducer
export default templateSlice.reducer;
