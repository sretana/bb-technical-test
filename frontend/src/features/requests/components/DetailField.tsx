import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

import { colors } from "../../../shared/theme/colors";

interface DetailFieldProps {
  label: string;
  children: ReactNode;
  highlighted?: boolean;
}

export function DetailField({
  label,
  children,
  highlighted = false,
}: DetailFieldProps) {
  return (
    <Box
      sx={{
        p: 2,
        minWidth: 0,
        borderRadius: "16px",
        backgroundColor: highlighted
          ? colors.gold[50]
          : colors.neutral.background,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          display: "block",
          mb: 0.5,
          color: highlighted
            ? colors.gold[700]
            : colors.neutral.textSecondary,
        }}
      >
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 15.5,
          fontWeight: highlighted ? 400 : 600,
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
        }}
      >
        {children}
      </Typography>
    </Box>
  );
}