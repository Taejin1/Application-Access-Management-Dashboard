import { Box, styled } from '@mui/material';
import { corePalette } from '../../../../Themes/colours';
import { useState, useEffect } from 'react';

import UserGroupsSection from './UserGroupsSection';
import ApplicationsScopesDropdown from './ApplicationsScopesDropdown';
import { groupsClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import EditUserGroupsModal from '../../Dashboard/EditUserGroupsModal';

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
  minHeight: 'calc(100vh - 200px)',
});

const ListWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
});

export default function ApplicationsAccessList({ apps }) {
  const { id } = useParams<{ id: string }>();

  // current groups for user
  const [userGroups, setUserGroups] = useState<string[]>([]);

  // edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // open edit modal, ancored to click element
  const handleOpenEdit = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
    setEditModalOpen(true);
  };

  // close edit modal and clear anchor
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setAnchorEl(null);
  };

  // persists after modal save
  const handleSaveGroups = async (newGroups: string[]) => {
    setUserGroups(newGroups);
    setReloadTrigger((prev) => prev + 1);
  };

  // fetch users current groups by id
  useEffect(() => {
    async function fetchUserGroups() {
      if (!id) return;
      try {
        const groups = await groupsClient.getGroupsByUserId(id);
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
      {/* User groups row with "EDIT" button */}
      <UserGroupsSection groups={userGroups} onEdit={handleOpenEdit} />

      {/* Edit modal for managing user group */}
      <EditUserGroupsModal
        open={editModalOpen}
        anchorEl={anchorEl}
        onClose={handleCloseEdit}
        onSave={handleSaveGroups}
        currentGroups={userGroups}
        userId={id ?? ''}
      />

      {/* Per-application access accordions */}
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
