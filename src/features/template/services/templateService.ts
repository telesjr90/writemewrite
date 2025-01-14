import { TemplateItem, TemplateResponse, TemplateService } from '../types';

/**
 * API error handler
 */
const handleApiError = (error: unknown): never => {
  if (error instanceof Response) {
    throw new Error(`API Error: ${error.statusText}`);
  }
  throw error;
};

/**
 * Template service implementation
 */
export const templateService: TemplateService = {
  async getItem(id: string): Promise<TemplateItem> {
    try {
      const response = await fetch(`/api/templates/${id}`);
      if (!response.ok) throw response;

      const data: TemplateResponse<TemplateItem> = await response.json();
      if (data.status === 'error') {
        throw new Error(data.message);
      }

      return data.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getItems(): Promise<TemplateItem[]> {
    try {
      const response = await fetch('/api/templates');
      if (!response.ok) throw response;

      const data: TemplateResponse<TemplateItem[]> = await response.json();
      if (data.status === 'error') {
        throw new Error(data.message);
      }

      return data.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createItem(
    data: Omit<TemplateItem, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<TemplateItem> {
    try {
      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw response;

      const result: TemplateResponse<TemplateItem> = await response.json();
      if (result.status === 'error') {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updateItem(
    id: string,
    data: Partial<TemplateItem>
  ): Promise<TemplateItem> {
    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw response;

      const result: TemplateResponse<TemplateItem> = await response.json();
      if (result.status === 'error') {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async deleteItem(id: string): Promise<void> {
    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw response;

      const result: TemplateResponse<void> = await response.json();
      if (result.status === 'error') {
        throw new Error(result.message);
      }
    } catch (error) {
      handleApiError(error);
    }
  },
};
