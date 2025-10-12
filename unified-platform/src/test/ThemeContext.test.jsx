import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';

// Mock component for testing
const TestComponent = () => {
    const { mode, highContrast, largeText, toggleMode, toggleHighContrast, toggleLargeText } = useTheme();

    return (
        <div>
            <div data-testid="mode">{mode}</div>
            <div data-testid="high-contrast">{highContrast ? 'true' : 'false'}</div>
            <div data-testid="large-text">{largeText ? 'true' : 'false'}</div>
            <button onClick={toggleMode} data-testid="toggle-mode">Toggle Mode</button>
            <button onClick={toggleHighContrast} data-testid="toggle-contrast">Toggle Contrast</button>
            <button onClick={toggleLargeText} data-testid="toggle-text">Toggle Text</button>
        </div>
    );
};

const renderWithTheme = (component) => {
    return render(
        <ThemeProvider>
            {component}
        </ThemeProvider>
    );
};

describe('ThemeContext', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('should initialize with default theme settings', () => {
        renderWithTheme(<TestComponent />);

        expect(screen.getByTestId('mode')).toHaveTextContent('light');
        expect(screen.getByTestId('high-contrast')).toHaveTextContent('false');
        expect(screen.getByTestId('large-text')).toHaveTextContent('false');
    });

    it('should restore theme settings from localStorage', () => {
        localStorage.setItem('theme-mode', 'dark');
        localStorage.setItem('high-contrast', 'true');
        localStorage.setItem('large-text', 'true');

        renderWithTheme(<TestComponent />);

        expect(screen.getByTestId('mode')).toHaveTextContent('dark');
        expect(screen.getByTestId('high-contrast')).toHaveTextContent('true');
        expect(screen.getByTestId('large-text')).toHaveTextContent('true');
    });

    it('should toggle theme mode', async () => {
        renderWithTheme(<TestComponent />);

        expect(screen.getByTestId('mode')).toHaveTextContent('light');

        const toggleButton = screen.getByTestId('toggle-mode');
        await userEvent.click(toggleButton);

        expect(screen.getByTestId('mode')).toHaveTextContent('dark');

        await userEvent.click(toggleButton);

        expect(screen.getByTestId('mode')).toHaveTextContent('light');
    });

    it('should toggle high contrast', async () => {
        renderWithTheme(<TestComponent />);

        expect(screen.getByTestId('high-contrast')).toHaveTextContent('false');

        const toggleButton = screen.getByTestId('toggle-contrast');
        await userEvent.click(toggleButton);

        expect(screen.getByTestId('high-contrast')).toHaveTextContent('true');

        await userEvent.click(toggleButton);

        expect(screen.getByTestId('high-contrast')).toHaveTextContent('false');
    });

    it('should toggle large text', async () => {
        renderWithTheme(<TestComponent />);

        expect(screen.getByTestId('large-text')).toHaveTextContent('false');

        const toggleButton = screen.getByTestId('toggle-text');
        await userEvent.click(toggleButton);

        expect(screen.getByTestId('large-text')).toHaveTextContent('true');

        await userEvent.click(toggleButton);

        expect(screen.getByTestId('large-text')).toHaveTextContent('false');
    });

    it('should save settings to localStorage', async () => {
        renderWithTheme(<TestComponent />);

        const modeToggle = screen.getByTestId('toggle-mode');
        const contrastToggle = screen.getByTestId('toggle-contrast');
        const textToggle = screen.getByTestId('toggle-text');

        await userEvent.click(modeToggle);
        await userEvent.click(contrastToggle);
        await userEvent.click(textToggle);

        expect(localStorage.getItem('theme-mode')).toBe('dark');
        expect(localStorage.getItem('high-contrast')).toBe('true');
        expect(localStorage.getItem('large-text')).toBe('true');
    });

    it('should apply accessibility classes to body', async () => {
        renderWithTheme(<TestComponent />);

        const contrastToggle = screen.getByTestId('toggle-contrast');
        const textToggle = screen.getByTestId('toggle-text');

        // Toggle high contrast
        await userEvent.click(contrastToggle);

        await waitFor(() => {
            expect(document.body.classList.contains('high-contrast')).toBe(true);
        });

        // Toggle large text
        await userEvent.click(textToggle);

        await waitFor(() => {
            expect(document.body.classList.contains('large-text')).toBe(true);
        });

        // Toggle back
        await userEvent.click(contrastToggle);
        await userEvent.click(textToggle);

        await waitFor(() => {
            expect(document.body.classList.contains('high-contrast')).toBe(false);
            expect(document.body.classList.contains('large-text')).toBe(false);
        });
    });

    it('should handle multiple toggles correctly', async () => {
        renderWithTheme(<TestComponent />);

        const modeToggle = screen.getByTestId('toggle-mode');
        const contrastToggle = screen.getByTestId('toggle-contrast');
        const textToggle = screen.getByTestId('toggle-text');

        // Toggle all settings
        await userEvent.click(modeToggle);
        await userEvent.click(contrastToggle);
        await userEvent.click(textToggle);

        expect(screen.getByTestId('mode')).toHaveTextContent('dark');
        expect(screen.getByTestId('high-contrast')).toHaveTextContent('true');
        expect(screen.getByTestId('large-text')).toHaveTextContent('true');

        // Toggle all back
        await userEvent.click(modeToggle);
        await userEvent.click(contrastToggle);
        await userEvent.click(textToggle);

        expect(screen.getByTestId('mode')).toHaveTextContent('light');
        expect(screen.getByTestId('high-contrast')).toHaveTextContent('false');
        expect(screen.getByTestId('large-text')).toHaveTextContent('false');
    });
});
