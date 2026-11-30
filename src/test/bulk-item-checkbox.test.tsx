import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BulkItemCheckbox } from '@/components/BulkSelectControls';

describe('BulkItemCheckbox', () => {
  it('chama onToggle ao clicar e não propaga para o item', () => {
    const onToggle = vi.fn(); const parent = vi.fn();
    render(<div onClick={parent}><BulkItemCheckbox checked={false} onToggle={onToggle} label="X" /></div>);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar X' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(parent).not.toHaveBeenCalled();
  });
});
