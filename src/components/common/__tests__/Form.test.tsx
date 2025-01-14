import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test-utils/test-utils';
import { Form, FormField, FormError, FormActions } from '../Form';
import { Input } from '../Input';
import { Button } from '../Button';
import { z } from 'zod';

const schema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormData = z.infer<typeof schema>;

describe('Form', () => {
  const defaultValues: FormData = {
    username: '',
    email: '',
    password: '',
  };

  const mockSubmit = jest.fn();

  beforeEach(() => {
    mockSubmit.mockClear();
  });

  it('renders form fields correctly', () => {
    render(
      <Form<FormData> schema={schema} onSubmit={mockSubmit} defaultValues={defaultValues}>
        {({ register }) => (
          <>
            <FormField name="username" label="Username">
              <Input {...register('username')} id="username" />
            </FormField>
            <FormField name="email" label="Email">
              <Input {...register('email')} id="email" />
            </FormField>
            <FormField name="password" label="Password">
              <Input {...register('password')} type="password" id="password" />
            </FormField>
          </>
        )}
      </Form>
    );

    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('validates form fields on submit', async () => {
    render(
      <Form<FormData> schema={schema} onSubmit={mockSubmit} defaultValues={defaultValues}>
        {({ register, formState: { errors } }) => (
          <>
            <FormField name="username" label="Username">
              <Input {...register('username')} id="username" error={errors.username?.message} />
            </FormField>
            <FormActions>
              <Button type="submit">Submit</Button>
            </FormActions>
          </>
        )}
      </Form>
    );

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
    });

    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('submits form when validation passes', async () => {
    render(
      <Form<FormData> schema={schema} onSubmit={mockSubmit} defaultValues={defaultValues}>
        {({ register, formState: { errors } }) => (
          <>
            <FormField name="username" label="Username">
              <Input {...register('username')} id="username" error={errors.username?.message} />
            </FormField>
            <FormField name="email" label="Email">
              <Input {...register('email')} id="email" error={errors.email?.message} />
            </FormField>
            <FormField name="password" label="Password">
              <Input {...register('password')} type="password" id="password" error={errors.password?.message} />
            </FormField>
            <FormActions>
              <Button type="submit">Submit</Button>
            </FormActions>
          </>
        )}
      </Form>
    );

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'testuser' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('displays form field errors correctly', async () => {
    render(
      <Form<FormData> schema={schema} onSubmit={mockSubmit} defaultValues={defaultValues}>
        {({ register, formState: { errors } }) => (
          <>
            <FormField name="email" label="Email">
              <Input {...register('email')} id="email" error={errors.email?.message} />
              {errors.email && <FormError message={errors.email.message} />}
            </FormField>
            <FormActions>
              <Button type="submit">Submit</Button>
            </FormActions>
          </>
        )}
      </Form>
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'invalid-email' },
    });

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    });
  });

  it('applies custom className to form elements', () => {
    render(
      <Form<FormData>
        schema={schema}
        onSubmit={mockSubmit}
        defaultValues={defaultValues}
        className="custom-form"
      >
        {({ register }) => (
          <>
            <FormField name="username" label="Username" className="custom-field">
              <Input {...register('username')} id="username" />
            </FormField>
            <FormActions className="custom-actions">
              <Button type="submit">Submit</Button>
            </FormActions>
          </>
        )}
      </Form>
    );

    expect(screen.getByRole('form')).toHaveClass('custom-form');
    expect(screen.getByLabelText('Username').closest('.custom-field')).toBeInTheDocument();
    expect(screen.getByRole('button').closest('.custom-actions')).toBeInTheDocument();
  });

  it('handles async submission correctly', async () => {
    const asyncSubmit = jest.fn().mockImplementation(() => Promise.resolve());
    
    render(
      <Form<FormData> schema={schema} onSubmit={asyncSubmit} defaultValues={defaultValues}>
        {({ register, formState: { isSubmitting } }) => (
          <>
            <FormField name="username" label="Username">
              <Input {...register('username')} id="username" />
            </FormField>
            <FormActions>
              <Button type="submit" loading={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            </FormActions>
          </>
        )}
      </Form>
    );

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'testuser' },
    });

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(asyncSubmit).toHaveBeenCalled();
    });
  });
}); 