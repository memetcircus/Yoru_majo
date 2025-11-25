import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from './Card';

/**
 * Property-based tests for Card component
 * **Feature: yorumajo-frontend, Property 4: Card hover triggers effects**
 * **Feature: yorumajo-frontend, Property 9: Card selection plays appropriate effects**
 * **Feature: yorumajo-frontend, Property 10: Locked cards are non-interactive**
 * **Validates: Requirements 2.2, 2.7, 2.8**
 */

describe('Card Component - Property Tests', () => {
  /**
   * Property 4: Card hover triggers effects
   * For any card hover event, the frontend should apply hover animations and play whisper sound
   */
  it('Property 4: Card hover triggers effects', async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();
    const onClick = vi.fn();

    render(
      <Card
        cardId="A1"
        isSelected={false}
        isLocked={false}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Hover over the card
    await user.hover(card);

    // Verify hover callback was triggered
    expect(onHover).toHaveBeenCalledTimes(1);

    // Verify card has hover class
    expect(card).toHaveClass('card--hover');
  });

  /**
   * Property 4: Locked cards should not trigger hover effects
   */
  it('Property 4: Locked cards do not trigger hover effects', async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();
    const onClick = vi.fn();

    render(
      <Card
        cardId="A1"
        isSelected={false}
        isLocked={true}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Hover over the locked card
    await user.hover(card);

    // Verify hover callback was NOT triggered
    expect(onHover).not.toHaveBeenCalled();

    // Verify card does not have hover class
    expect(card).not.toHaveClass('card--hover');
  });

  /**
   * Property 9: Card selection plays appropriate effects
   * For any card selection, the frontend should play appropriate animation based on phase
   */
  it('Property 9: Fear phase selection shows fear effects', () => {
    const onHover = vi.fn();
    const onClick = vi.fn();

    const { container } = render(
      <Card
        cardId="A1"
        isSelected={true}
        isLocked={false}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Verify card has selected class
    expect(card).toHaveClass('card--selected');
    expect(card).toHaveClass('card--fear-selected');

    // Verify flash and spark effects are present
    const flashEffect = container.querySelector('.card__flash--fear');
    const sparkEffect = container.querySelector('.card__spark--fear');

    expect(flashEffect).toBeInTheDocument();
    expect(sparkEffect).toBeInTheDocument();
  });

  /**
   * Property 9: Closer phase selection shows closer effects
   */
  it('Property 9: Closer phase selection shows closer effects', () => {
    const onHover = vi.fn();
    const onClick = vi.fn();

    const { container } = render(
      <Card
        cardId="A1"
        isSelected={true}
        isLocked={false}
        phase="closer"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Verify card has selected class
    expect(card).toHaveClass('card--selected');
    expect(card).toHaveClass('card--closer-selected');

    // Verify flash and spark effects are present
    const flashEffect = container.querySelector('.card__flash--closer');
    const sparkEffect = container.querySelector('.card__spark--closer');

    expect(flashEffect).toBeInTheDocument();
    expect(sparkEffect).toBeInTheDocument();
  });

  /**
   * Property 10: Locked cards are non-interactive
   * For any locked card, the frontend should prevent interaction
   */
  it('Property 10: Locked cards are non-interactive', async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();
    const onClick = vi.fn();

    render(
      <Card
        cardId="A1"
        isSelected={false}
        isLocked={true}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Verify card has locked class
    expect(card).toHaveClass('card--locked');

    // Verify card is not focusable
    expect(card).toHaveAttribute('tabIndex', '-1');
    expect(card).toHaveAttribute('aria-disabled', 'true');

    // Try to click the locked card
    await user.click(card);

    // Verify click callback was NOT triggered
    expect(onClick).not.toHaveBeenCalled();
  });

  /**
   * Property 10: Selected cards should not trigger click again
   */
  it('Property 10: Selected cards do not trigger click', async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();
    const onClick = vi.fn();

    render(
      <Card
        cardId="A1"
        isSelected={true}
        isLocked={false}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const card = screen.getByRole('button', { name: /Card A1/i });

    // Try to click the selected card
    await user.click(card);

    // Verify click callback was NOT triggered
    expect(onClick).not.toHaveBeenCalled();
  });

  /**
   * Property test: Card renders with correct image path
   */
  it('renders card with correct image path', () => {
    const onHover = vi.fn();
    const onClick = vi.fn();

    render(
      <Card
        cardId="B3"
        isSelected={false}
        isLocked={false}
        phase="fear"
        onHover={onHover}
        onClick={onClick}
      />
    );

    const image = screen.getByAltText('Card B3');
    expect(image).toHaveAttribute('src', '/assets/cards/B3.png');
  });
});
