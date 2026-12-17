import { Box, Stack, Typography } from "@mui/material";
import { colors } from "../../../shared/theme/colors";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({
  password,
}: PasswordStrengthProps) {
  const length = password.length;

  const level =
    length >= 12 ? 3 :
    length >= 8 ? 2 :
    length > 0 ? 1 :
    0;

  const indicatorColor =
    level === 1
      ? colors.status.error.main
      : level === 2
        ? colors.status.warning.main
        : colors.status.success.main;

  return (
    <Stack spacing={0.75}>
      <Stack direction="row" spacing={0.5} aria-hidden="true">
        {[1, 2, 3].map((segment) => (
          <Box
            key={segment}
            sx={{
              flex: 1,
              height: 4,
              borderRadius: "2px",
              backgroundColor:
                segment <= level
                  ? indicatorColor
                  : "#E7E6DC",
              transition: "background-color 200ms ease",
            }}
          />
        ))}
      </Stack>

      <Typography
        variant="caption"
        sx={{ color: "text.secondary" }}
      >
        Mínimo 8 caracteres.
      </Typography>
    </Stack>
  );
}