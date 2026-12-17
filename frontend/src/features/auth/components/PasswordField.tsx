import {
  useState,
  type ChangeEventHandler,
  type FocusEventHandler,
  type Ref,
} from "react";

import {
  Box,
  FormLabel,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";

import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import visibilityIcon from "../../../assets/icons/visibility.svg";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onBlur: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  inputRef: Ref<HTMLInputElement>;
  autoComplete: string;
  errorMessage?: string | undefined;
  disabled?: boolean;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  inputRef,
  autoComplete,
  errorMessage,
  disabled = false,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Stack spacing={1}>
      <FormLabel htmlFor={id}>
        {label}
      </FormLabel>

      <TextField
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        inputRef={inputRef}
        type={isVisible ? "text" : "password"}
        placeholder="••••••••"
        autoComplete={autoComplete}
        disabled={disabled}
        error={Boolean(errorMessage)}
        helperText={errorMessage}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  aria-label={
                    isVisible
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  onClick={() => setIsVisible((previous) => !previous)}
                  onMouseDown={(event) => event.preventDefault()}
                  edge="end"
                  disabled={disabled}
                >
                  {isVisible ? (
                    <VisibilityOffOutlinedIcon
                      sx={{ fontSize: 18 }}
                    />
                  ) : (
                    <Box
                      component="img"
                      src={visibilityIcon}
                      alt=""
                      sx={{
                        width: 18,
                        height: 18,
                      }}
                    />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Stack>
  );
}