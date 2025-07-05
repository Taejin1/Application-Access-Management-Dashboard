import { Box, styled, Tabs, Tab } from '@mui/material'
import { useState, useEffect } from 'react'
import { corePalette } from '../../../../Themes/colours'
import DataPermissionPage from '../DataPermissionPage'
import ApplicationsAccessList from '../ApplicationsAccessList'
import ProfileContentWrapper from "../ProfileContentWrapper";
import UserGroupsSection from "../UserGroupsSection/UserGroupsSection";
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';

import { 
  usersClient, 
  applicationsClient,
} from '../../apiClients';
import { useParams } from 'react-router-dom'

const RowWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100vw',
  backgroundColor: corePalette.grey10,
})

const TabsWrapper = styled(Box)({
  display: 'flex',
  width: '100vw',
  height: '64px',
  alignItems: 'flex-start',
  flexShrink: 0,
  borderBottom: '1px solid var(--Base-colours-neutrals-grey-50, #CED8E2)',
  backgroundColor: corePalette.grey10,
})

const StyledTabs = styled(Tabs)({
  marginLeft: '32px',
  minHeight: 0,
  '& .MuiTabs-indicator': {
    backgroundColor: '#1DB954',
    transition: 'all 0.5s cubic-bezier(0.19, 1, 0.22, 1)',
  },
  '& .MuiTabs-flexContainer': {
    gap: '12px',
  },
})

const StyledTab = styled(Tab)({
  height: '64px',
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
    color: corePalette.green300,
  },

  '&:hover': {
    backgroundColor: corePalette.grey30,
  },
})

const ContentWrapper = styled(Box)({
  width: '100%',
  minHeight: 'calc(100vh - 300px)', 
})

type Role = {
  roleId: string;
  roleName: string;
};

type AppData = {
  icon: string;
  name: string;
  roles: Role[];
};

export default function ApplicationsDataGroup(): JSX.Element {
  const [tab, setTab] = useState('applications')
  const [apps, setApps] = useState<AppData[]>([]);
  const { id } = useParams();

  useEffect(() => {
    async function fetchApps() {
      const userId = id ?? '159803e-ce66-46aa-ac6a-a5a543f7feef';
      const [allApplications, userRoles] = await Promise.all([
        applicationsClient.getAllApplications(),
        usersClient.getUserAppRoleScopes(userId),
      ]);
      // Merge roles into applications
      const appsData = allApplications.map(app => {
        const userApp = userRoles.find(r => r.appId === app.id);
        return {
          icon: LogoMini, // or use a mapping if you have icons per app
          name: app.name,
          roles: userApp ? userApp.roles.map(r => r.roleName) : ['NO ACCESS'],
        };
      });
      setApps(appsData);
    }
    fetchApps();
  }, []);

  const renderTabContent = () => {
    switch (tab) {
      case 'data':
        return <DataPermissionPage />
      case 'applications':
        return <ApplicationsAccessList apps={apps} />
      default:
        return null
    }
  }

  return (
    <RowWrapper>
      <TabsWrapper>
        <StyledTabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          textColor='inherit'
          TabIndicatorProps={{ style: { bottom: 0 } }}
        >
          <StyledTab label='Applications' value='applications' />
          <StyledTab label='Data' value='data' />
        </StyledTabs>
      </TabsWrapper>

      <ContentWrapper>{renderTabContent()}</ContentWrapper>
    </RowWrapper>
  )
}
