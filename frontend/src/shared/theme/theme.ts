import { createTheme } from "@mui/material/styles";
import { colors } from "./colors";

export const fonts = {
  primary: '"Schibsted Grotesk", Arial, sans-serif',
  mono: '"IBM Plex Mono", monospace',
} as const;

export const appTheme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: colors.brand[600],
      light: colors.brand[400],
      dark: colors.brand[800],
      contrastText: colors.neutral.surface,
    },

    secondary: {
      main: colors.gold[300],
      light: colors.gold[200],
      dark: colors.gold[400],
      contrastText: colors.brand[900],
    },

    background: {
      default: colors.neutral.background,
      paper: colors.neutral.surface,
    },

    text: {
      primary: colors.neutral.text,
      secondary: colors.neutral.textSecondary,
    },

    divider: colors.neutral.border,

    success: {
      main: colors.status.success.main,
      light: colors.status.success.background,
    },

    error: {
      main: colors.status.error.main,
      light: colors.status.error.background,
    },

    warning: {
      main: colors.status.warning.main,
      light: colors.status.warning.background,
    },

    info: {
      main: colors.status.info.main,
      light: colors.status.info.background,
    },
  },

  typography: {
    fontFamily: fonts.primary,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,

    h1: {
      fontSize: "2.875rem",
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: "-0.04em",
    },

    h2: {
      fontSize: "2.5rem",
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: "-0.035em",
    },

    h3: {
      fontSize: "1.75rem",
      fontWeight: 700,
      lineHeight: 1.2,
    },

    h4: {
      fontSize: "1.25rem",
      fontWeight: 700,
      lineHeight: 1.5,
    },

    h5: {
      fontSize: "1.125rem",
      fontWeight: 600,
    },

    h6: {
      fontSize: "1rem",
      fontWeight: 600,
    },

    body1: {
      fontSize: "0.96875rem",
      lineHeight: 1.5,
    },

    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.5,
    },

    caption: {
      fontSize: "0.8125rem",
      lineHeight: 1.5,
    },

    button: {
      fontSize: "0.9375rem",
      fontWeight: 600,
      textTransform: "none",
    },
  },

  shape: {
    borderRadius: 14,
  },

  spacing: 8,

  components: {
    MuiButton: {
        defaultProps: {
            disableElevation: true,
        },

        styleOverrides: {
            root: {
            borderRadius: 14,
            minHeight: 44,
            padding: "10px 20px",

            "&.Mui-focusVisible": {
                outline: `3px solid ${colors.brand[500]}`,
                outlineOffset: 3,
            },

            variants: [
                {
                props: {
                    variant: "contained",
                    color: "primary",
                },

                style: {
                    backgroundColor: colors.brand[800],

                    "&:hover": {
                    backgroundColor: colors.brand[900],
                    },
                },
                },
                {
                props: {
                    variant: "contained",
                    color: "secondary",
                },

                style: {
                    backgroundColor: colors.gold[300],
                    color: colors.brand[900],
                    boxShadow: "inset 0 -2px 0 #6A521940",

                    "&:hover": {
                    backgroundColor: colors.gold[400],
                    boxShadow: "inset 0 -2px 0 #6A521940",
                    },
                },
                },
            ],
            },
        },
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        fullWidth: true,
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.neutral.input,
          borderRadius: 14,
          minHeight: 52,

          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "transparent",
          },

          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.neutral.borderStrong,
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.brand[600],
          },

          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.status.error.main,
          },
        },

        input: {
          padding: "14px 16px",
          fontSize: "0.96875rem",

          "&::placeholder": {
            color: colors.neutral.placeholder,
            opacity: 1,
          },
        },

        multiline: {
          padding: "14px 16px",

          "& textarea": {
            padding: 0,
          },
        },
      },
    },

    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontSize: "0.875rem",
          fontWeight: 600,
          color: colors.neutral.text,
        },

        asterisk: {
          color: colors.status.error.main,
        },
      },
    },

    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginRight: 0,
          marginTop: 8,
          fontSize: "0.8125rem",
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 28,
        },

        elevation1: {
          boxShadow:
            "0 2px 8px -2px #1920150F, 0 1px 2px #1920150D",
        },
      },
    },

    MuiCard: {
      defaultProps: {
        elevation: 1,
      },
      styleOverrides: {
        root: {
          borderRadius: 28,
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 30,
          fontSize: "0.8125rem",
          fontWeight: 600,
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 28,
        },
      },
    },

    MuiLink: {
      styleOverrides: {
        root: {
          color: colors.brand[700],
          fontWeight: 600,
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.brand[900],
          borderRadius: 8,
          fontSize: "0.8125rem",
        },
      },
    },
  },
});