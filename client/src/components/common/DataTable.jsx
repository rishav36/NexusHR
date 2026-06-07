import { Box, TextField, InputAdornment, IconButton, alpha } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { useState } from 'react';

const DataTable = ({ rows = [], columns, loading = false, pageSize = 10, searchable = true, onRowClick, sx = {}, ...props }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paginationModel, setPaginationModel] = useState({ pageSize, page: 0 });

  const filteredRows = searchQuery
    ? rows.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : rows;

  return (
    <Box sx={{ width: '100%' }}>
      {searchable && (
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: 1, maxWidth: 350 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />
          <IconButton
            size="small"
            sx={{
              border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.3)}`,
              borderRadius: '10px',
              p: 1,
            }}
          >
            <FileDownloadIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      )}
      <DataGrid
        rows={filteredRows}
        columns={columns}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[5, 10, 25, 50]}
        loading={loading}
        onRowClick={onRowClick}
        disableRowSelectionOnClick
        autoHeight
        getRowId={(row) => row._id || row.id}
        sx={{
          border: 'none',
          borderRadius: 3,
          bgcolor: (t) => alpha(t.palette.background.paper, 0.5),
          '& .MuiDataGrid-columnHeaders': {
            bgcolor: (t) => alpha(t.palette.background.paper, 0.8),
            borderRadius: '12px 12px 0 0',
          },
          '& .MuiDataGrid-cell': {
            borderColor: 'rgba(255,255,255,0.04)',
            '&:focus': { outline: 'none' },
          },
          '& .MuiDataGrid-row': {
            '&:hover': {
              bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
              cursor: onRowClick ? 'pointer' : 'default',
            },
          },
          '& .MuiDataGrid-footerContainer': { borderColor: 'rgba(255,255,255,0.06)' },
          '& .MuiDataGrid-columnSeparator': { display: 'none' },
          ...sx,
        }}
        {...props}
      />
    </Box>
  );
};

export default DataTable;
