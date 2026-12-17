import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Stack, Typography } from "@mui/material";
import { MockModeBanner } from "../../../shared/components/MockModeBanner";
import { RequestTable } from "../components/RequestTable";
import { RequestPagination } from "../components/RequestPagination";
import { RequestListState } from "../components/RequestListState";
import { useRequestList } from "../hooks/useRequestList";
import plusIcon from "../../../assets/icons/plus.svg";
import { RequestCreatedSnackbar } from "../components/RequestCreatedSnackbar";

export function RequestListPage() {
  const {
    requests,
    total,
    page,
    limit,
    isLoading,
    error,
    changePage,
    changeLimit,
    reload,
  } = useRequestList();

  const showEmptyState = !isLoading && requests.length === 0;
  const showError = !isLoading && error !== null;
  const showTable = !showError && !showEmptyState;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography component="h1" variant="h1">
            Mis solicitudes
          </Typography>

          <Typography
            sx={{
              mt: 0.75,
              color: "text.secondary",
            }}
          >
            Revisa el estado de cada envío y abre el detalle
            para gestionarlo.
          </Typography>
        </Box>

        <Button
          component={RouterLink}
          to="/solicitudes/nueva"
          variant="contained"
          color="secondary"
          startIcon={
            <Box
              component="img"
              src={plusIcon}
              alt=""
              sx={{ width: 18, height: 18 }}
            />
          }
        >
          Nueva solicitud
        </Button>
      </Stack>

      <MockModeBanner />

      {(showError || showEmptyState) && (
        <RequestListState
          error={error}
          onRetry={reload}
        />
      )}

      {showTable && (
        <Box>
          <RequestTable
            requests={requests}
            isLoading={isLoading}
          />

          {!isLoading && (
            <RequestPagination
              page={page}
              limit={limit}
              total={total}
              onPageChange={changePage}
              onLimitChange={changeLimit}
            />
          )}
        </Box>
      )}

      <RequestCreatedSnackbar />
    </Stack>
  );
}