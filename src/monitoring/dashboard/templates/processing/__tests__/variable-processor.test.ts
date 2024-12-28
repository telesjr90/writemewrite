import { TemplateVariableProcessor } from '../variable-processor';
import { TemplateDefinition } from '../../types';
import { ValidationError } from '../../errors';

describe('TemplateVariableProcessor', () => {
  let processor: TemplateVariableProcessor;

  beforeEach(() => {
    processor = new TemplateVariableProcessor();
  });

  it('processes basic variables correctly', async () => {
    const template: TemplateDefinition = {
      variables: [
        {
          name: 'name',
          type: 'string',
          required: true
        },
        {
          name: 'count',
          type: 'number',
          default: 0
        }
      ]
    } as TemplateDefinition;

    const result = await processor.process(template, {
      name: 'test',
      count: '42'
    });

    expect(result).toEqual({
      name: 'test',
      count: 42
    });
  });

  it('handles dependencies correctly', async () => {
    const template: TemplateDefinition = {
      variables: [
        {
          name: 'firstName',
          type: 'string',
          required: true
        },
        {
          name: 'lastName',
          type: 'string',
          required: true
        },
        {
          name: 'fullName',
          type: 'string',
          transform: '${firstName} ${lastName}'
        }
      ]
    } as TemplateDefinition;

    const result = await processor.process(template, {
      firstName: 'John',
      lastName: 'Doe'
    });

    expect(result).toEqual({
      firstName: 'John',
      lastName: 'Doe',
      fullName: 'John Doe'
    });
  });

  it('throws on circular dependencies', async () => {
    const template: TemplateDefinition = {
      variables: [
        {
          name: 'a',
          type: 'string',
          transform: '${b}'
        },
        {
          name: 'b',
          type: 'string',
          transform: '${a}'
        }
      ]
    } as TemplateDefinition;

    await expect(processor.process(template, {}))
      .rejects
      .toThrow(ValidationError);
  });
}); 