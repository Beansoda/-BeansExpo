import { useEffect } from 'react';
import { render, screen } from '@testing-library/react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ToastHost } from '@/components/feedback/Toast';
import { ToastProvider, useToast } from '@/hooks/useToast';

function ToastTrigger() {
  const { showToast } = useToast();
  useEffect(() => {
    showToast({ title: 'Saved', variant: 'success' });
    showToast({ title: 'Failed', variant: 'error' });
    showToast({ title: 'Heads up', variant: 'info' });
  }, [showToast]);
  return <ToastHost />;
}

describe('feedback components', () => {
  it('renders loading, empty, and error states', async () => {
    await render(<LoadingState message="Please wait" />);
    expect(screen.getByTestId('loading-state')).toBeTruthy();

    await render(
      <EmptyState title="Nothing here" description="Try later" />,
    );
    expect(screen.getByTestId('empty-state')).toBeTruthy();

    await render(<ErrorState message="Network offline" />);
    expect(screen.getByTestId('error-state')).toBeTruthy();
  });

  it('renders toast variants', async () => {
    await render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    expect(screen.getByTestId('toast-success')).toBeTruthy();
    expect(screen.getByTestId('toast-error')).toBeTruthy();
    expect(screen.getByTestId('toast-info')).toBeTruthy();
  });
});
