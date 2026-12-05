import { useEffect, useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAutoSelectSingleOption } from './useAutoSelectSingleOption';

function Harness({ hydrateExisting = false }: { hydrateExisting?: boolean }) {
  const [value, setValue] = useState('');
  useEffect(() => {
    if (hydrateExisting) setValue('profissional-salvo');
  }, [hydrateExisting]);
  useAutoSelectSingleOption([{ id: 'profissional-unico' }], value, setValue);
  return <output data-testid="value">{value}</output>;
}

describe('seleção automática de opção única', () => {
  it('preenche um formulário novo', async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId('value')).toHaveTextContent('profissional-unico'));
  });
  it('espera a hidratação e preserva o profissional salvo', async () => {
    render(<Harness hydrateExisting />);
    await waitFor(() => expect(screen.getByTestId('value')).toHaveTextContent('profissional-salvo'));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByTestId('value')).toHaveTextContent('profissional-salvo');
  });
});
