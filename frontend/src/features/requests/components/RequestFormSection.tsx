import type { ReactNode } from "react";
import { Avatar, Box, Stack, Typography } from "@mui/material";

import { colors } from "../../../shared/theme/colors";

interface RequestFormSectionProps {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}

export function RequestFormSection({
  number,
  title,
  description,
  children,
}: RequestFormSectionProps) {
  return (
    <Box
      component="section"
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "220px minmax(0, 1fr)",
        },
        gap: 4,
        p: { xs: 3, md: 4.5 },
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "flex-start" }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 30,
            height: 30,
            borderRadius: "10px",
            backgroundColor: colors.brand[800],
            color: colors.gold[200],
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          {number}
        </Avatar>

        <Box>
          <Typography
            component="h2"
            sx={{
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            {title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              mt: 0.5,
              color: "text.secondary",
            }}
          >
            {description}
          </Typography>
        </Box>
      </Stack>

      <Stack spacing={2.25}>
        {children}
      </Stack>
    </Box>
  );
}