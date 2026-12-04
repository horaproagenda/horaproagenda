import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DeleteProfessionalDialog } from './DeleteProfessionalDialog';

function dialog(open: boolean, name: string) {
  return (
    <DeleteProfessionalDialog
      open={open}
      name={name}
      impact={null}
      busy={false}
      onCancel={vi.fn()}
      onConfirm={vi.fn()}
    />
  );
}

describe('confirmação de exclusão de profissional', () => {
  it('limpa Apagar tudo e EXCLUIR após um fechamento controlado', () => {
    const { rerender } = render(dialog(true, 'Primeiro profissional'));

    fireEvent.click(screen.getByLabelText(/Apagar tudo/));
    fireEvent.change(screen.getByLabelText('Digite EXCLUIR para confirmar'), {
      target: { value: 'EXCLUIR' },
    });
    expect(screen.getByRole('button', { name: 'Apagar tudo' })).toBeEnabled();

    // O pai fecha pela prop open após a exclusão; onOpenChange não é chamado.
    rerender(dialog(false, ''));
    rerender(dialog(true, 'Segundo profissional'));

    expect(screen.getByLabelText(/Manter os cadastros/)).toBeChecked();
    expect(screen.getByLabelText(/Apagar tudo/)).not.toBeChecked();
    expect(screen.queryByLabelText('Digite EXCLUIR para confirmar')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apagar profissional' })).toBeEnabled();
  });
});
