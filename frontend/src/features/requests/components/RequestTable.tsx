import { Link as RouterLink } from "react-router-dom";

import {
  Avatar,
  Box,
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { EmailStatusChip } from "./EmailStatusChip";
import type { RequestRecord } from "../types/request.types";
import { colors } from "../../../shared/theme/colors";
import { fonts } from "../../../shared/theme/theme";
import { getInitials } from "../../../shared/utils/get-initials";

import {
  formatDate,
  formatRequestId,
} from "../../../shared/utils/formatters";

import arrowRightIcon from "../../../assets/icons/arrow-right.svg";

interface RequestTableProps {
  requests: RequestRecord[];
  isLoading: boolean;
}

const headers = [
  "ID",
  "Nombre / correo",
  "Asunto",
  "Fecha",
  "Estado",
  "Acción",
];

const avatarColors = [
  {
    background: colors.brand[100],
    color: colors.brand[600],
  },
  {
    background: "#ECE8DC",
    color: "#5E5A44",
  },
  {
    background: colors.status.info.background,
    color: colors.status.info.main,
  },
];

export function RequestTable({
  requests,
  isLoading,
}: RequestTableProps) {
  return (
    <TableContainer>
      <Table
        aria-label="Mis solicitudes"
        aria-busy={isLoading}
        sx={{
          minWidth: 850,
          tableLayout: "fixed",
          borderCollapse: "separate",
          borderSpacing: "0 8px",

          "& .MuiTableCell-root": {
            borderBottom: 0,
          },

          "& .MuiTableBody-root .MuiTableCell-root": {
            backgroundColor: colors.neutral.surface,
            py: 2,
          },

          "& .MuiTableBody-root .MuiTableCell-root:first-of-type": {
            borderRadius: "18px 0 0 18px",
          },

          "& .MuiTableBody-root .MuiTableCell-root:last-of-type": {
            borderRadius: "0 18px 18px 0",
          },
        }}
      >
        <TableHead>
          <TableRow>
            {headers.map((header, index) => (
              <TableCell
                key={header}
                align={index === 5 ? "center" : "left"}
                sx={{
                  width: ["8%", "36%", "23%", "12%", "14%", "7%"][index],
                  fontSize: 13,
                  fontWeight: 500,
                  color: "text.secondary",
                  py: 1,
                  px: 2.5,
                }}
              >
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {isLoading
            ? Array.from({ length: 5 }, (_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton width={34} />
                  </TableCell>

                  <TableCell>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ alignItems: "center" }}
                    >
                      <Skeleton
                        variant="rounded"
                        width={40}
                        height={40}
                      />

                      <Box sx={{ flex: 1 }}>
                        <Skeleton width="70%" />
                        <Skeleton width="50%" />
                      </Box>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Skeleton width="80%" />
                  </TableCell>

                  <TableCell>
                    <Skeleton width="80%" />
                  </TableCell>

                  <TableCell>
                    <Skeleton
                      variant="rounded"
                      width="85%"
                      height={28}
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Skeleton
                      variant="rounded"
                      width={40}
                      height={40}
                      sx={{ mx: "auto" }}
                    />
                  </TableCell>
                </TableRow>
              ))
            : requests.map((request) => {
                const avatarStyle =
                  avatarColors[request.id % avatarColors.length];

                return (
                  <TableRow key={request.id}>
                    <TableCell sx={{ px: 2.5 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: fonts.mono,
                          color: "text.secondary",
                        }}
                      >
                        {formatRequestId(request.id)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          variant="rounded"
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "12px",
                            backgroundColor: avatarStyle?.background,
                            color: avatarStyle?.color,
                            fontSize: 14,
                            fontWeight: 700,
                          }}
                        >
                          {getInitials(request.nombre)}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            noWrap
                            title={request.nombre}
                            sx={{ fontWeight: 600 }}
                          >
                            {request.nombre}
                          </Typography>

                          <Typography
                            noWrap
                            variant="caption"
                            title={request.correo}
                            sx={{
                              display: "block",
                              color: "text.secondary",
                            }}
                          >
                            {request.correo}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Typography
                        noWrap
                        variant="body2"
                        title={request.asunto}
                      >
                        {request.asunto}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        {formatDate(request.creado_en)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <EmailStatusChip
                        status={request.estado_correo}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        component={RouterLink}
                        to={`/solicitudes/${request.id}`}
                        aria-label={`Ver solicitud ${request.id}`}
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "12px",
                          backgroundColor: colors.neutral.input,
                        }}
                      >
                        <Box
                          component="img"
                          src={arrowRightIcon}
                          alt=""
                          sx={{ width: 16, height: 16 }}
                        />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}