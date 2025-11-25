import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PersonaSnapshot } from './PersonaSnapshot';

/**
 * Property-based tests for PersonaSnapshot component
 * **Feature: yorumajo-frontend, Property 16: Persona snapshot shows both title and text**
 * **Validates: Requirements 4.4**
 */

describe('PersonaSnapshot Component - Property Tests', () => {
  /**
   * Property 16: Persona snapshot shows both title and text
   * For any persona snapshot display, the frontend should render both the title and paragraph text
   */
  it('Property 16: Displays both title and text', () => {
    const title = 'The Watcher in the Shadows';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest. You keep watch over others\' moods, terrified of being the one who fails them.';

    render(<PersonaSnapshot title={title} text={text} />);

    // Verify title is rendered
    expect(screen.getByText(title)).toBeInTheDocument();

    // Verify text is rendered
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  /**
   * Property 16: Title is displayed prominently
   */
  it('Property 16: Title is rendered as heading', () => {
    const title = 'The Watcher in the Shadows';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    render(<PersonaSnapshot title={title} text={text} />);

    // Verify title is rendered as h3
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent(title);
  });

  /**
   * Property 16: Text is displayed in paragraph
   */
  it('Property 16: Text is rendered in paragraph', () => {
    const title = 'The Watcher in the Shadows';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    const { container } = render(<PersonaSnapshot title={title} text={text} />);

    // Verify text is in a paragraph element
    const paragraph = container.querySelector('.persona-snapshot__text');
    expect(paragraph).toBeInTheDocument();
    expect(paragraph).toHaveTextContent(text);
  });

  /**
   * Property 16: Component has proper ARIA labeling
   */
  it('Property 16: Has proper accessibility attributes', () => {
    const title = 'The Watcher in the Shadows';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    render(<PersonaSnapshot title={title} text={text} />);

    // Verify article role is present
    const article = screen.getByRole('article', { name: /persona snapshot/i });
    expect(article).toBeInTheDocument();
  });

  /**
   * Property test: Handles long title
   */
  it('handles long title text', () => {
    const longTitle = 'The Watcher in the Shadows Who Stands at the Edge of the Mirror Reflecting All That Is Hidden';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    render(<PersonaSnapshot title={longTitle} text={text} />);

    expect(screen.getByText(longTitle)).toBeInTheDocument();
  });

  /**
   * Property test: Handles long text
   */
  it('handles long paragraph text', () => {
    const title = 'The Watcher';
    const longText = 'You flinch at rigid faces yet carry a small judge inside your own chest. You keep watch over others\' moods, terrified of being the one who fails them. It is easier to disappear into thought than to admit how much you want someone to stay. The mirror sees the weight you carry, the silent vigil you keep, and the fear that if you stop watching, everything will fall apart.';

    render(<PersonaSnapshot title={title} text={longText} />);

    expect(screen.getByText(longText)).toBeInTheDocument();
  });

  /**
   * Property test: Handles special characters
   */
  it('handles special characters in title and text', () => {
    const title = 'The "Watcher" & Observer';
    const text = 'You\'re watching... aren\'t you? The mirror knows—it always does.';

    render(<PersonaSnapshot title={title} text={text} />);

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  /**
   * Property test: Card structure is present
   */
  it('renders with card-style structure', () => {
    const title = 'The Watcher';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    const { container } = render(<PersonaSnapshot title={title} text={text} />);

    // Verify card structure elements are present
    expect(container.querySelector('.persona-snapshot__card')).toBeInTheDocument();
    expect(container.querySelector('.persona-snapshot__header')).toBeInTheDocument();
    expect(container.querySelector('.persona-snapshot__body')).toBeInTheDocument();
    expect(container.querySelector('.persona-snapshot__footer')).toBeInTheDocument();
  });

  /**
   * Property test: Attribution is present
   */
  it('displays attribution footer', () => {
    const title = 'The Watcher';
    const text = 'You flinch at rigid faces yet carry a small judge inside your own chest.';

    render(<PersonaSnapshot title={title} text={text} />);

    // Verify attribution is present
    expect(screen.getByText('— The Mirror')).toBeInTheDocument();
  });
});
