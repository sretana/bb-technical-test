import { Box } from "@mui/material";
import logo from "../../assets/bb-logo.png";

interface AppLogoProps {
  size?: number;
}

export function AppLogo({ size = 44 }: AppLogoProps) {
  return (
    <Box
      component="img"
      src={logo}
      alt="B&B"
      sx={{
        width: size,
        height: size,
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}