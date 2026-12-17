import { Box, Stack, Typography } from "@mui/material";

import { env } from "../../config/env";
import { colors } from "../theme/colors";
import flaskIcon from "../../assets/icons/flask.svg";

export function MockModeBanner() {
  if (!env.MAIL_SIMULATED) {
    return null;
  }

  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{
        alignItems: "center",
        backgroundColor: colors.brand[900],
        color: "#D7DECB",
        borderRadius: "16px",
        p: 1.5,
      }}
    >
      <Box
        sx={{
          display: "grid",
          placeItems: "center",
          width: 32,
          height: 32,
          borderRadius: "10px",
          backgroundColor: colors.gold[300],
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src={flaskIcon}
          alt=""
          sx={{ width: 18, height: 18 }}
        />
      </Box>

      <Typography variant="body2">
        <Box
          component="span"
          sx={{ fontWeight: 600, color: "#FFFFFF" }}
        >
          Modo simulado.{" "}
        </Box>

        Las solicitudes se registran normalmente, pero no se
        envían correos reales.
      </Typography>
    </Stack>
  );
}