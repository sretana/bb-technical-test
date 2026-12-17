import {
  Box,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";

import { colors } from "../../../shared/theme/colors";

import chevronDownIcon from "../../../assets/icons/chevron-down.svg";
import chevronLeftIcon from "../../../assets/icons/chevron-left.svg";
import chevronRightIcon from "../../../assets/icons/chevron-right.svg";

interface RequestPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

const pageSizes = [10, 25, 50, 100];

function SelectIcon({ className }: { className?: string }) {
  return (
    <img
      className={className}
      src={chevronDownIcon}
      alt=""
      width={14}
      height={14}
    />
  );
}

export function RequestPagination({
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
}: RequestPaginationProps) {
  const firstRecord = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastRecord = Math.min(page * limit, total);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        px: 0.5,
        py: 1,
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center" }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Filas por página
        </Typography>

        <Select<number>
          value={limit}
          onChange={(event) =>
            onLimitChange(Number(event.target.value))
          }
          IconComponent={SelectIcon}
          size="small"
          inputProps={{ "aria-label": "Filas por página" }}
          sx={{
            minHeight: 34,
            height: 34,
            width: 76,
            backgroundColor: colors.neutral.surface,
            borderRadius: "12px",

            "& .MuiSelect-select": {
              py: 0.75,
              pl: 1.5,
              fontSize: 14,
            },
          }}
        >
          {pageSizes.map((size) => (
            <MenuItem key={size} value={size}>
              {size}
            </MenuItem>
          ))}
        </Select>
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center" }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {firstRecord}–{lastRecord} de {total}
        </Typography>

        <IconButton
          aria-label="Página anterior"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          sx={{
            backgroundColor: colors.neutral.surface,
            borderRadius: "12px",
            width: 36,
            height: 36,
          }}
        >
          <Box
            component="img"
            src={chevronLeftIcon}
            alt=""
            sx={{ width: 16, height: 16 }}
          />
        </IconButton>

        <IconButton
          aria-label="Página siguiente"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          sx={{
            backgroundColor: colors.neutral.surface,
            borderRadius: "12px",
            width: 36,
            height: 36,
          }}
        >
          <Box
            component="img"
            src={chevronRightIcon}
            alt=""
            sx={{ width: 16, height: 16 }}
          />
        </IconButton>
      </Stack>
    </Stack>
  );
}