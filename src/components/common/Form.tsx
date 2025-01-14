import React from 'react';
import classNames from 'classnames';
import { useForm, UseFormReturn, FieldValues, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export interface FormProps<T extends FieldValues> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  schema: z.ZodType<T>;
  onSubmit: (data: T) => void | Promise<void>;
  defaultValues?: Partial<T>;
  children: (methods: UseFormReturn<T>) => React.ReactNode;
  className?: string;
}

export interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  label?: string;
  children: React.ReactNode;
  className?: string;
}

export function Form<T extends FieldValues>({
  schema,
  onSubmit,
  defaultValues,
  children,
  className,
  ...props
}: FormProps<T>) {
  const methods = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  return (
    <form
      className={classNames('space-y-6', className)}
      onSubmit={methods.handleSubmit(onSubmit)}
      {...props}
    >
      {children(methods)}
    </form>
  );
}

export function FormField<T extends FieldValues>({
  name,
  label,
  children,
  className,
}: FormFieldProps<T>) {
  return (
    <div className={classNames('space-y-1', className)}>
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      {children}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p className="mt-1 text-sm text-red-600" role="alert">
      {message}
    </p>
  );
}

export function FormActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={classNames(
        'flex items-center justify-end space-x-2',
        className
      )}
    >
      {children}
    </div>
  );
}

// Example usage:
/*
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

function LoginForm() {
  const handleSubmit = async (data: FormData) => {
    // Handle form submission
  };

  return (
    <Form<FormData>
      schema={schema}
      onSubmit={handleSubmit}
      defaultValues={{
        email: '',
        password: '',
      }}
    >
      {({ register, formState: { errors } }) => (
        <>
          <FormField name="email" label="Email">
            <Input
              {...register('email')}
              type="email"
              error={errors.email?.message}
              fullWidth
            />
          </FormField>

          <FormField name="password" label="Password">
            <Input
              {...register('password')}
              type="password"
              error={errors.password?.message}
              fullWidth
            />
          </FormField>

          <FormActions>
            <Button type="submit">
              Sign In
            </Button>
          </FormActions>
        </>
      )}
    </Form>
  );
}
*/ 