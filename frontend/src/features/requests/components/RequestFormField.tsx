import { Controller, type Control } from "react-hook-form";

import {
  FormLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import type { CreateRequestFormValues } from "../schemas/create-request.schema";
import { fonts } from "../../../shared/theme/theme";

interface RequestFormFieldProps {
  name: keyof CreateRequestFormValues;
  control: Control<CreateRequestFormValues>;
  label: string;
  placeholder: string;
  maxLength: number;
  type?: "text" | "email";
  multiline?: boolean;
  showCounter?: boolean;
  disabled?: boolean;
}

export function RequestFormField({
  name,
  control,
  label,
  placeholder,
  maxLength,
  type = "text",
  multiline = false,
  showCounter = false,
  disabled = false,
}: RequestFormFieldProps) {
  const id = `request-${name}`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { ref, ...field }, fieldState }) => (
        <Stack spacing={1}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <FormLabel htmlFor={id} required>
              {label}
            </FormLabel>

            {showCounter && (
              <Typography
                variant="caption"
                sx={{
                  fontFamily: fonts.mono,
                  color: "text.secondary",
                }}
              >
                {field.value.length.toLocaleString("en-US")}
                {" / "}
                {maxLength.toLocaleString("en-US")}
              </Typography>
            )}
          </Stack>

          <TextField
            {...field}
            id={id}
            inputRef={ref}
            type={type}
            placeholder={placeholder}
            multiline={multiline}
            minRows={multiline ? 7 : undefined}
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            disabled={disabled}
            required
            slotProps={{
              htmlInput: {
                maxLength,
              },
            }}
          />
        </Stack>
      )}
    />
  );
}