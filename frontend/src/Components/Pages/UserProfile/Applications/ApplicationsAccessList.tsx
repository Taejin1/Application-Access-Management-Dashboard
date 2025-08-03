import { Box, styled } from '@mui/material';
import { corePalette } from '../../../../Themes/colours';
import CustomTypography from '../../../Common/Typography';
import CustomChip from '../../../Common/Chip';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect } from 'react';

import UserGroupsSection from './UserGroupsSection';
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';
import ApplicationsScopesDropdown from './ApplicationsScopesDropdown';
import { usersClient, groupsClient, applicationsClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import EditUserGroupsModal from '../../Dashboard/EditUserGroupsModal';
import { NAVBAR_HEIGHT } from '../../../../Constants/Common/Dimensions.constants';

export interface AppAccess {
  icon: string;
  name: string;
  roles: string[];
  appId: string;
}

export interface ApplicationsAccessListProps {
  apps: AppAccess[];
}

const ProfileContentWrapper = styled(Box)({
  display: 'flex',
  width: '100%',
  padding: '0px 32px 32px 32px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '32px',

  background: corePalette.grey10,
  //marginBottom: '27px',
  //position: 'relative',
  //height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
  minHeight: 'calc(100vh - 200px)', //todo: check
});

const ListWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
});

export default function ApplicationsAccessList({ apps }) {
  const { id } = useParams();
  const [userGroups, setUserGroups] = useState<string[]>([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleOpenEdit = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
    setEditModalOpen(true);
  };

  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setAnchorEl(null);
  };

  const handleSaveGroups = async (newGroups: string[]) => {
    setUserGroups(newGroups);
    // so that useEffect will run on save
    setReloadTrigger((prev) => prev + 1);
  };

  // API request test useEffect
  useEffect(() => {
    async function fetchUserGroups() {
      const userId = id ?? ''; // TODO
      try {
        const groups = await groupsClient.getGroupsByUserId(userId);
        // Assuming groups is an array of objects with a 'name' property:
        const groupNames = groups.map((g: { name: string }) => g.name);
        setUserGroups(groupNames);
      } catch (error) {
        console.error('Failed to fetch user groups:', error);
        setUserGroups([]);
      }
    }

    fetchUserGroups();
  }, [id]);

  return (
    <ProfileContentWrapper>
      <UserGroupsSection groups={userGroups} onEdit={handleOpenEdit} />
      <EditUserGroupsModal
        open={editModalOpen}
        anchorEl={anchorEl}
        onClose={handleCloseEdit}
        onSave={handleSaveGroups}
        currentGroups={userGroups}
        userId={id ?? ''}
      />

      <ListWrapper>
        {apps.map(({ icon, name, roles, appId }, idx) => {
          return (
            <ApplicationsScopesDropdown
              key={name}
              icon={icon}
              name={name}
              appId={appId}
              roles={roles}
              idx={idx}
              reloadTrigger={reloadTrigger}
            />
          );
        })}
      </ListWrapper>
    </ProfileContentWrapper>
  );
}
