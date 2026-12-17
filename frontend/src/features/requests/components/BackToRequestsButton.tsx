import { Link as RouterLink } from "react-router-dom";
import { Box, Button } from "@mui/material";

import { colors } from "../../../shared/theme/colors";
import arrowLeftIcon from "../../../assets/icons/arrow-left.svg";

interface BackToRequestsButtonProps {
  disabled?: boolean;
}

export function BackToRequestsButton({
  disabled = false,
}: BackToRequestsButtonProps) {
  return (
    <Button
      component={RouterLink}
      to="/solicitudes"
      disabled={disabled}
      startIcon={
        <Box
          component="img"
          src={arrowLeftIcon}
          alt=""
          sx={{ width: 16, height: 16 }}
        />
      }
      sx={{
        alignSelf: "flex-start",
        minHeight: 36,
        px: 1.75,
        py: 0.75,
        borderRadius: "12px",
        backgroundColor: colors.neutral.surface,
        color: colors.neutral.textSecondary,
        fontSize: 14,
        boxShadow: "0 2px 4px #1920150F",

        "&:hover": {
          backgroundColor: colors.brand[50],
        },
      }}
    >
      Volver a solicitudes
    </Button>
  );
}