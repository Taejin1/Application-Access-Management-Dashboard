import { Box, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState , useEffect } from 'react';

import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';
import ApplicationsScopesDropdown from './ApplicationsScopesDropdown';
import { 
  usersClient,
  groupsClient,
  applicationsClient,
} from '../apiClients';
import { useParams } from 'react-router-dom';
import EditUserGroupsModal from '../Dashboard/EditUserGroupsModal';

const exampleUserId = '0159803e-ce66-46aa-ac6a-a5a543f7feef';

export interface AppAccess {
  icon: string;
  name: string;
  roles: string[];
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
  marginBottom: '27px',

  background: corePalette.grey10,
  position: 'relative',
  minHeight: 'calc(100vh - 200px)',
});

const ListWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
});

//todo
const IconWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '8px',
});

const Row = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  padding: '16px',
  gap: '16px',
  width: '1856px',
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '16px',
  background: corePalette.white,
  cursor: 'pointer',
});

const NameText = styled(CustomTypography)({
  color: '#022034',
  fontFamily: 'Roboto',
  fontSize: '20px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '150%',
  letterSpacing: '0.2px',
});

const ChipsRow = styled(Box)({
  display: 'flex',
  gap: '8px',
});

const DropdownWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '48px',
  marginLeft: 'auto'
});

//todo: ask if multiple dropdowns can be open at same time
export default function ApplicationsAccessList({ apps }) {
  //currently only zero dash expands
  const [isZeroDashExpanded, setIsZeroDashExpanded] = useState(false);
  const { id } = useParams();
  const [userGroups, setUserGroups] = useState<string[]>([])
  const [editModalOpen, setEditModalOpen] = useState(false);

  const handleSaveGroups = (newGroups: string[]) => {
    setUserGroups(newGroups);
  };

  // API request test useEffect
  useEffect(() => {
  async function fetchUserGroups() {
    const userId = id ?? '159803e-ce66-46aa-ac6a-a5a543f7feef'; // fallback ID if needed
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
      <UserGroupsSection
        groups={userGroups}
        onEdit={() => setEditModalOpen(true)}
        />
        <EditUserGroupsModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          onSave={handleSaveGroups}
          currentGroups={userGroups}
          userId={id ?? ''}
      />

    <ListWrapper>
      {apps.map(({ icon, name, roles }, idx) => {
          return (
            <ApplicationsScopesDropdown
              key={name}
              icon={icon}
              name={name}
              roles={roles}
              idx={idx}
            />
          );
    })}
      </ListWrapper>
    </ProfileContentWrapper>
  );
}