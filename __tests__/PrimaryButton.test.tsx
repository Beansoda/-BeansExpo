import { render, fireEvent, screen } from '@testing-library/react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';

describe('PrimaryButton', () => {
  it('renders the label', async () => {
    await render(<PrimaryButton label="开始" onPress={jest.fn()} />);
    expect(screen.getByText('开始')).toBeTruthy();
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <PrimaryButton
        label="开始"
        onPress={onPress}
        disabled
        testID="primary-disabled"
      />,
    );

    await fireEvent.press(screen.getByTestId('primary-disabled'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('calls onPress when enabled', async () => {
    const onPress = jest.fn();
    await render(
      <PrimaryButton label="开始" onPress={onPress} testID="primary-enabled" />,
    );

    await fireEvent.press(screen.getByTestId('primary-enabled'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
