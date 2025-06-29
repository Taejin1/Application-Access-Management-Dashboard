import { Box, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
const ProfileContentWrapper = styled(Box)({
  display: 'flex',
  // width: '1440px',
  width: '100vw',
  padding: '0 32px 32px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '32px',
  background: corePalette.grey10
});

export default ProfileContentWrapper;