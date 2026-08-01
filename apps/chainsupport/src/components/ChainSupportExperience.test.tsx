import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChainSupportExperience } from './ChainSupportExperience';

const props = {
  officialSite: 'https://onvanar.com/',
  announcementArchive: 'https://t.me/s/vanarchain',
  lastVerified: '2026-08-01T00:00:00Z',
};

describe('ChainSupportExperience', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('keeps Continue disabled until a holding location is selected', () => {
    render(<ChainSupportExperience {...props} />);
    const continueButton = screen.getByRole('button', { name: 'Continue' });
    expect(continueButton).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Self-custody wallet/ }));
    expect(continueButton).toBeEnabled();
  });

  it('opens a prepared human support form from the journey', () => {
    render(<ChainSupportExperience {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /Exchange I hold/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('dialog', { name: 'Prepare a safe support case.' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Question or issue' })).toHaveValue(
      'Please confirm the current published migration status for exchange-held VANRY.',
    );
  });

  it('shows the returned case reference without claiming delivery', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ caseId: 'CS-TEST-123', delivered: false, createdAt: '2026-08-01T00:00:00Z' }),
        { status: 202, headers: { 'content-type': 'application/json' } },
      ),
    );
    render(<ChainSupportExperience {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Talk to a human now' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Question or issue' }), {
      target: { value: 'Please help me understand the current migration status.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Prepare support case' }));
    await waitFor(() => expect(screen.getByText('Case prepared locally')).toBeVisible());
    expect(screen.getByText('CS-TEST-123')).toBeVisible();
  });
});
