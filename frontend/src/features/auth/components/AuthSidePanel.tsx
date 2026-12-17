import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { colors } from "../../../shared/theme/colors";

interface AuthSidePanelProps {
  children: ReactNode;
  title: string;
  highlightedTitle: string;
  description: string;
}

export function AuthSidePanel({
  children,
  title,
  highlightedTitle,
  description,
}: AuthSidePanelProps) {
  return (
    <>
      <Box
        sx={{
          flex: 1,
          minHeight: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </Box>

      <Box sx={{ maxWidth: 420 }}>
        <Typography
          component="p"
          sx={{
            fontSize: "clamp(2.25rem, 3.65vw, 3.25rem)",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            color: "#F3F1E3",
          }}
        >
          {title}

          <Box
            component="span"
            sx={{
              display: "block",
              color: colors.gold[300],
            }}
          >
            {highlightedTitle}
          </Box>
        </Typography>

        <Typography
          sx={{
            mt: 2.5,
            fontSize: 16,
            color: "#B3C0A7",
          }}
        >
          {description}
        </Typography>
      </Box>
    </>
  );
}