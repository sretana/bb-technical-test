import type { ReactNode } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import { AppLogo } from "../components/AppLogo";
import { colors } from "../theme/colors";

interface AuthLayoutProps {
  children: ReactNode;
  sidePanel: ReactNode;
}

export function AuthLayout({
  children,
  sidePanel,
}: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          lg: "repeat(2, minmax(0, 1fr))",
        },
        gap: 4,
        p: { xs: 2, sm: 3, lg: 4 },
      }}
    >
      <Box
        component="main"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 460,
            p: { xs: 3, sm: 5 },
            borderRadius: "28px",
            boxShadow:
              "0 18px 40px -10px #19201538, 0 2px 4px #1920150A",
          }}
        >
          <Stack spacing={4}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <AppLogo />

              <Box>
                <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                  B&B
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Gestión de solicitudes
                </Typography>
              </Box>
            </Stack>

            {children}
          </Stack>
        </Paper>
      </Box>

      <Box
        component="aside"
        sx={{
          display: { xs: "none", lg: "flex" },
          flexDirection: "column",
          backgroundColor: colors.brand[800],
          minHeight: "calc(100dvh - 64px)",
          borderRadius: "32px",
          overflow: "hidden",
          p: 6,
        }}
      >
        {sidePanel}
      </Box>
    </Box>
  );
}