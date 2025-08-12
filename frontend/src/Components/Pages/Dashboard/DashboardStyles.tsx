import { Box, OutlinedInput, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
import { NAVBAR_HEIGHT } from '../../../Constants/Common/Dimensions.constants';
import CustomButton from '../../Common/Button';

// Main containers

const VIEWPORT_MIN = 1440;
const SECTION_X_PAD = 32;
const GRID_MIN_WIDTH = VIEWPORT_MIN - SECTION_X_PAD * 2;

export const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
  backgroundColor: corePalette.grey10,
});

export const HeaderSection = styled(Box)({
  display: 'flex',
  width: '100%',
  padding: '8px 32px',
  alignItems: 'center',
  borderRadius: '0 0 16px 16px',
  backgroundColor: corePalette.white,
  marginTop: 65,
});

export const HeaderChips = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  padding: '8px',
  alignItems: 'center',
  gap: '4px',
  borderRadius: '4px',
  border: `1px solid ${corePalette.grey50}`,
  background: corePalette.white,
  minHeight: 40,
  //maxWidth: 375,
  marginBottom: '16px',
  marginLeft: '8px',
  marginRight: '8px',
});

// Buttons used inside menus

export const CancelBtn = styled(CustomButton)({
  color: corePalette.offBlack100,
  textTransform: 'none',
  '&:hover': { backgroundColor: corePalette.grey50 },
});

export const SaveBtn = styled(CustomButton)({
  background: corePalette.yellow150,
  color: corePalette.offBlack100,
  textTransform: 'none',
  '&:hover': { backgroundColor: corePalette.yellow200 },
});

export const MenuFooter = styled(Box)({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '8px',
  padding: '12px 8px 4px',
  borderTop: `1px solid ${corePalette.grey30}`,
  minHeight: '56px',
});

// Inputs
export const SearchInput = styled(OutlinedInput)({
  width: '380px',
  height: '40px',
  paddingLeft: '0',
  backgroundColor: corePalette.white,
  '& .MuiOutlinedInput-input': {
    padding: '4px 12px',
    fontSize: '14px',
    '&::placeholder': {
      color: corePalette.grey100,
    },
  },
  '& .MuiInputAdornment-root': { alignSelf: 'center' },
  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
});

export const FilterControls = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '24px',
  position: 'relative',
  paddingLeft: '12px',
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: '4px',
    bottom: '4px',
    width: '1px',
    backgroundColor: corePalette.grey50,
  },
});

// Table layout

export const TableSection = styled(Box)({
  display: 'flex',
  width: '100%',
  padding: '16px 32px 16px 32px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '32px',
  background: corePalette.white,
  marginTop: 22,
});

export const DataTableBox = styled(Box)({
  width: '100%',
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '8px',
  overflowY: 'hidden',
  overflowX: 'auto',
});

export const TableContainer = styled(Box)({
  width: '100%',
  flex: 1,
  backgroundColor: corePalette.white,
  border: 'none',
});

export const TableHeader = styled(Box)({
  display: 'grid',
  gridTemplateColumns: '300px 100px 380px 320px 330px',
  minWidth: GRID_MIN_WIDTH,
  backgroundColor: corePalette.white,
  borderBottom: `1px solid ${corePalette.grey50}`,
  height: 40,
  '& > *': {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    padding: '12px 8px',
    '&:not(:last-child)::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      bottom: 2,
      right: 0,
      width: 1,
      backgroundColor: corePalette.grey50,
    },
  },

  '@media (min-width: 1440px)': {
    gridTemplateColumns: '1.1fr 0.5fr 1.6fr 1.7fr 1.8fr',
  },
});

export const TableFooter = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '8px',
  padding: '16px 0px',
  backgroundColor: corePalette.white,
});

export const TableRow = styled(Box)<{ isHovered?: boolean }>(({ isHovered }) => ({
  display: 'grid',
  gridTemplateColumns: '300px 100px 380px 320px 330px',
  minWidth: GRID_MIN_WIDTH,
  padding: '12px 8px',
  borderBottom: `1px solid ${corePalette.grey30}`,
  backgroundColor: isHovered ? corePalette.grey10 : corePalette.white,
  cursor: 'pointer',
  transition: 'background-color 0.2s ease',
  '&:hover': { backgroundColor: corePalette.grey10 },
  '&:last-child': { borderBottom: 'none' },

  '@media (min-width: 1440px)': {
    gridTemplateColumns: '1.1fr 0.5fr 1.6fr 1.7fr 1.8fr',
  },
}));

export const UserCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '12px',
});

export const UserInfo = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
});

export const StatusCell = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  '& .MuiChip-label .MuiTypography-root': {
    textTransform: 'none',
  },
});

export const GroupCell = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  overflow: 'hidden',
  width: '100%',
  '& .MuiChip-label .MuiTypography-root': {
    textTransform: 'none',
  },
});

export const ApplicationsCell = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  overflow: 'hidden',
  width: '100%',
  paddingLeft: 2,
  '& .MuiChip-label .MuiTypography-root': {
    textTransform: 'none',
  },
});

export const StudiesCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  overflow: 'hidden',
  width: '100%',
  paddingLeft: 8,
  '& .MuiChip-label .MuiTypography-root': {
    textTransform: 'none',
  },
});

export const RowsPerPageContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
});

export const EmptyState = styled(Box)({
  width: '100%',
  padding: '48px 16px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: corePalette.white,
  borderBottom: `1px solid ${corePalette.grey30}`,
});
