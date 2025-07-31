import { Box, styled, Tabs, Tab } from '@mui/material';
import { useState, useEffect } from 'react';
import { corePalette } from '../../../../Themes/colours';
import DataPermissionPage from '../Data/DataPermissionPage';
import ApplicationsAccessList from '../Applications/ApplicationsAccessList';
import UserGroupsSection from '../Applications/UserGroupsSection';
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';
import { CustomTabs } from '../../../Common/Tabs';
import { usersClient, applicationsClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import { NAVBAR_HEIGHT } from '../../../../Constants/Common/Dimensions.constants';
import { PROFILE_HEADER_HEIGHT } from '../../../../Constants/Common/Dimensions.constants';

const RowWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '64px',
  alignItems: 'flex-start',
  flexShrink: 0,
  backgroundColor: corePalette.grey10,
  padding: '0 32px',
});

const BottomBorder = styled(Box)({
  width: '100%',
  position: 'relative',
  zIndex: 0,
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    height: '1px',
    backgroundColor: '#CED8E2',
    zIndex: -1,
  },
});

const ContentWrapper = styled(Box)({
  width: '100%',
  //height: `calc(100vh - ${NAVBAR_HEIGHT}px - ${PROFILE_HEADER_HEIGHT}px)` //todo: check
});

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
  const [tab, setTab] = useState('applications');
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
      const appsData = allApplications.map((app) => {
        const userApp = userRoles.find((r) => r.appId === app.id);
        return {
          icon: LogoMini, // or use a mapping if you have icons per app
          name: app.name,
          roles: userApp ? userApp.roles.map((r) => r.roleName) : ['NO ACCESS'],
        };
      });
      setApps(appsData);
    }
    fetchApps();
  }, []);

  const renderTabContent = () => {
    switch (tab) {
      case 'data':
        return <DataPermissionPage />;
      case 'applications':
        return <ApplicationsAccessList apps={apps} />;
      default:
        return null;
    }
  };

  return (
    <>
      <RowWrapper>
        <BottomBorder>
          <CustomTabs
            variant="sub-navigation"
            tabs={[
              { label: 'Applications', value: 'applications' },
              { label: 'Data', value: 'data' },
            ]}
            size="large"
            indicatorLocation="bottom"
            tabGap="12px"
            mode="light"
            value={tab}
            onChange={(_, value) => setTab(value)}
            tabProps={{
              sx: {
                textTransform: 'none',
                padding: '20px 12px',
                color: corePalette.grey100,
                fontSize: '16px',
                lineHeight: '150%',
                letterSpacing: '0.32px',
                '&.Mui-selected': {
                  color: corePalette.green300,
                  fontWeight: 700,
                },
              },
            }}
          />
        </BottomBorder>
      </RowWrapper>

      <ContentWrapper>{renderTabContent()}</ContentWrapper>
    </>
  );
}
