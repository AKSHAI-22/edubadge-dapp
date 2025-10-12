import React, { createContext, useContext, useState, useEffect } from 'react';
import { createTheme, ThemeProvider as MUIThemeProvider } from '@mui/material/styles';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    const [mode, setMode] = useState(() => {
        const saved = localStorage.getItem('theme-mode');
        return saved || 'light';
    });

    const [highContrast, setHighContrast] = useState(() => {
        const saved = localStorage.getItem('high-contrast');
        return saved === 'true';
    });

    const [largeText, setLargeText] = useState(() => {
        const saved = localStorage.getItem('large-text');
        return saved === 'true';
    });

    // Create theme based on settings
    const theme = createTheme({
        palette: {
            mode: mode,
            primary: {
                main: highContrast ? (mode === 'dark' ? '#ffffff' : '#000000') : '#1976d2',
                light: highContrast ? '#ffffff' : '#42a5f5',
                dark: highContrast ? '#000000' : '#1565c0',
                contrastText: highContrast ? (mode === 'dark' ? '#000000' : '#ffffff') : '#ffffff',
            },
            secondary: {
                main: highContrast ? (mode === 'dark' ? '#ffffff' : '#000000') : '#dc004e',
                light: highContrast ? '#ffffff' : '#ff5983',
                dark: highContrast ? '#000000' : '#9a0036',
                contrastText: highContrast ? (mode === 'dark' ? '#000000' : '#ffffff') : '#ffffff',
            },
            background: {
                default: highContrast
                    ? (mode === 'dark' ? '#000000' : '#ffffff')
                    : (mode === 'dark' ? '#121212' : '#f5f5f5'),
                paper: highContrast
                    ? (mode === 'dark' ? '#000000' : '#ffffff')
                    : (mode === 'dark' ? '#1e1e1e' : '#ffffff'),
            },
            text: {
                primary: highContrast
                    ? (mode === 'dark' ? '#ffffff' : '#000000')
                    : (mode === 'dark' ? '#ffffff' : '#000000'),
                secondary: highContrast
                    ? (mode === 'dark' ? '#ffffff' : '#000000')
                    : (mode === 'dark' ? '#b0b0b0' : '#666666'),
            },
            error: {
                main: highContrast ? '#ff0000' : '#f44336',
            },
            warning: {
                main: highContrast ? '#ffff00' : '#ff9800',
            },
            info: {
                main: highContrast ? '#00ffff' : '#2196f3',
            },
            success: {
                main: highContrast ? '#00ff00' : '#4caf50',
            },
        },
        typography: {
            fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
            h1: {
                fontWeight: 700,
                fontSize: largeText ? '3rem' : '2.5rem',
                lineHeight: 1.2,
            },
            h2: {
                fontWeight: 600,
                fontSize: largeText ? '2.5rem' : '2rem',
                lineHeight: 1.3,
            },
            h3: {
                fontWeight: 600,
                fontSize: largeText ? '2rem' : '1.75rem',
                lineHeight: 1.3,
            },
            h4: {
                fontWeight: 600,
                fontSize: largeText ? '1.75rem' : '1.5rem',
                lineHeight: 1.4,
            },
            h5: {
                fontWeight: 600,
                fontSize: largeText ? '1.5rem' : '1.25rem',
                lineHeight: 1.4,
            },
            h6: {
                fontWeight: 600,
                fontSize: largeText ? '1.25rem' : '1rem',
                lineHeight: 1.4,
            },
            body1: {
                fontSize: largeText ? '1.125rem' : '1rem',
                lineHeight: 1.6,
            },
            body2: {
                fontSize: largeText ? '1rem' : '0.875rem',
                lineHeight: 1.6,
            },
            button: {
                fontSize: largeText ? '1rem' : '0.875rem',
                fontWeight: 500,
                textTransform: 'none',
            },
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        padding: largeText ? '12px 24px' : '8px 16px',
                        fontSize: largeText ? '1rem' : '0.875rem',
                        fontWeight: 500,
                        textTransform: 'none',
                        boxShadow: highContrast ? 'none' : '0 2px 4px rgba(0,0,0,0.1)',
                        '&:hover': {
                            boxShadow: highContrast ? 'none' : '0 4px 8px rgba(0,0,0,0.15)',
                        },
                    },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderRadius: 12,
                        boxShadow: highContrast
                            ? `0 0 0 2px ${mode === 'dark' ? '#ffffff' : '#000000'}`
                            : '0 2px 8px rgba(0,0,0,0.1)',
                        border: highContrast ? `2px solid ${mode === 'dark' ? '#ffffff' : '#000000'}` : 'none',
                    },
                },
            },
            MuiTextField: {
                styleOverrides: {
                    root: {
                        '& .MuiOutlinedInput-root': {
                            borderRadius: 8,
                            fontSize: largeText ? '1rem' : '0.875rem',
                            '& fieldset': {
                                borderWidth: highContrast ? '2px' : '1px',
                                borderColor: highContrast
                                    ? (mode === 'dark' ? '#ffffff' : '#000000')
                                    : undefined,
                            },
                            '&:hover fieldset': {
                                borderColor: highContrast
                                    ? (mode === 'dark' ? '#ffffff' : '#000000')
                                    : undefined,
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: highContrast
                                    ? (mode === 'dark' ? '#ffffff' : '#000000')
                                    : undefined,
                                borderWidth: highContrast ? '2px' : '2px',
                            },
                        },
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontSize: largeText ? '0.875rem' : '0.75rem',
                        height: largeText ? 36 : 32,
                        borderRadius: 16,
                        borderWidth: highContrast ? '2px' : '1px',
                    },
                },
            },
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        boxShadow: highContrast ? 'none' : '0 2px 4px rgba(0,0,0,0.1)',
                        borderBottom: highContrast ? `2px solid ${mode === 'dark' ? '#ffffff' : '#000000'}` : 'none',
                    },
                },
            },
            MuiDrawer: {
                styleOverrides: {
                    paper: {
                        borderRight: highContrast ? `2px solid ${mode === 'dark' ? '#ffffff' : '#000000'}` : 'none',
                    },
                },
            },
        },
    });

    // Apply accessibility classes to body
    useEffect(() => {
        const body = document.body;

        if (highContrast) {
            body.classList.add('high-contrast');
        } else {
            body.classList.remove('high-contrast');
        }

        if (largeText) {
            body.classList.add('large-text');
        } else {
            body.classList.remove('large-text');
        }
    }, [highContrast, largeText]);

    // Save settings to localStorage
    useEffect(() => {
        localStorage.setItem('theme-mode', mode);
    }, [mode]);

    useEffect(() => {
        localStorage.setItem('high-contrast', highContrast.toString());
    }, [highContrast]);

    useEffect(() => {
        localStorage.setItem('large-text', largeText.toString());
    }, [largeText]);

    const toggleMode = () => {
        setMode(prev => prev === 'light' ? 'dark' : 'light');
    };

    const toggleHighContrast = () => {
        setHighContrast(prev => !prev);
    };

    const toggleLargeText = () => {
        setLargeText(prev => !prev);
    };

    const resetTheme = () => {
        setMode('light');
        setHighContrast(false);
        setLargeText(false);
    };

    const value = {
        mode,
        highContrast,
        largeText,
        toggleMode,
        toggleHighContrast,
        toggleLargeText,
        resetTheme,
    };

    return (
        <ThemeContext.Provider value={value}>
            <MUIThemeProvider theme={theme}>
                {children}
            </MUIThemeProvider>
        </ThemeContext.Provider>
    );
};
