import { Box, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
const ProfileContentWrapper = styled(Box)({
  display: 'flex',
  width: '100%',
  padding: '0px 32px 32px 32px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '32px',
  background: corePalette.grey10,

  marginBottom: '27px',
  minHeight: 'calc(100vh - 200px)',
});

export default ProfileContentWrapper;