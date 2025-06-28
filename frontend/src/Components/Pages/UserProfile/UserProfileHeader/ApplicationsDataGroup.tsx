import { Box, styled, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import { CustomTabs } from '../../../Common/Tabs';
import { corePalette } from '../../../../Themes/colours'

const RowWrapper = styled(Box)({
  display: 'flex',
  //width: '1376px',
  width: '100vw',
  height: '64px',
  alignItems: 'flex-start',
  flexShrink: 0,
  borderBottom: '1px solid var(--Base-colours-neutrals-grey-50, #CED8E2)',
  backgroundColor: corePalette.grey10, //
});

const StyledTabs = styled(Tabs)({
  marginLeft: '32px', //
  minHeight: 0,
  '& .MuiTabs-indicator': {
    backgroundColor: '#1DB954',
    transition: 'all 0.5s cubic-bezier(0.19, 1, 0.22, 1)',
  },
  '& .MuiTabs-flexContainer': {
    gap: '12px',
  },
});

const StyledTab = styled(Tab)({
  height: '64px', //
  textTransform: 'none',
  backgroundColor: 'transparent',
  transition: 'all 0.3s ease',
  textAlign: 'center',
  fontFamily: 'Roboto',
  fontSize: '16px',
  fontStyle: 'normal',
  fontWeight: 700,
  lineHeight: '150%',
  letterSpacing: '0.32px',

  '&.Mui-selected': {
    backgroundColor: corePalette.grey10,
    color: 'var(--Base-colours-green-green-300, #015831)',
  },

  '&:hover': {
    backgroundColor: corePalette.grey30,
  },
});

export default function UserProfileHeader(): JSX.Element {
  const [tab, setTab] = useState('applications');

  return (
    <RowWrapper>
      <StyledTabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        textColor="inherit"
        TabIndicatorProps={{ style: { bottom: 0 } }}
      >
        <StyledTab label="Applications" value="applications" />
        <StyledTab label="Data" value="data" />
      </StyledTabs>
    </RowWrapper>
  )
}
