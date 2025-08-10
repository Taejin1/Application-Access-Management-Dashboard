import { Popover, Box, Checkbox, styled } from '@mui/material';
import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import CustomButton from '../../Common/Button';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { corePalette } from '../../../Themes/colours';
import type { JSX } from 'react/jsx-runtime';
import { usersClient } from '../apiClients';

const PopoverContent = styled(Box)({
  width: '400px',
  maxHeight: '500px',
  backgroundColor: corePalette.white,
  borderRadius: '12px',
  boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.12)',
  overflow: 'hidden',
});

const SelectedGroupsContainer = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  padding: '16px 20px',
  backgroundColor: corePalette.grey10,
  borderBottom: `1px solid ${corePalette.grey30}`,
  minHeight: '60px',
  alignItems: 'center',
});

const GroupsListContainer = styled(Box)({
  maxHeight: '280px',
  overflowY: 'auto',
  padding: '8px 0',
});

const GroupItem = styled(Box)<{ selected?: boolean }>(({ selected }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: '12px 20px',
  backgroundColor: selected ? corePalette.green10 : 'transparent',
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: selected ? corePalette.green10 : corePalette.grey10,
  },
}));

const PopoverFooter = styled(Box)({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  padding: '16px 20px',
  borderTop: `1px solid ${corePalette.grey30}`,
  backgroundColor: corePalette.white,
});

interface EditUserGroupsModalProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onSave: (selectedGroups: string[]) => void;
  currentGroups: string[];
  userId: string;
}

const ALL_GROUPS = [
  ['Curator', 'Curators'],
  ['Admin', 'Admins'],
  ['Clinician', 'Clinicians'],
  ['Superuser', 'Superusers'],
  ['Viewer', 'Viewers'],
  ['DAC', 'DACs'],
  ['MTB Chair', 'MTBChairs'],
  ['PDTC', 'PDTCUsers'],
  ['Molecular Oncologist', 'MolecularOncologists'],
  ['Cancer Geneticist', 'CancerGeneticists'],
  ['Clinical Fellow', 'ClinicalFellows'],
  ['Reviewer', 'Reviewers'],
  ['MRD', 'MRD'],
  ['App Viewer', 'AppViewer'],
];

// // Converts backend group names to frontend display names
// function dbGroupsNamesToFrontend(dbGroups: string[]): string[] {
//   const frontendGroupNames = dbGroups.map((dbGroupName) => {
//     const match = ALL_GROUPS.find(([frontendName, backendName]) => {
//       return backendName === dbGroupName;
//     });
//     if (match) {
//       return match[0];
//     } else {
//       return dbGroupName;
//     }
//   });
//   return frontendGroupNames;
// }

// // Converts frontend group names to backend database names
// function FrontendtoDBName(frontendGroups: string[]): string[] {
//   const dbGroupNames = frontendGroups.map((frontendGroupName) => {
//     const match = ALL_GROUPS.find(([frontendName, backendName]) => {
//       return frontendName === frontendGroupName;
//     });
//     if (match) {
//       return match[1];
//     } else {
//       return frontendGroupName;
//     }
//   });
//   return dbGroupNames;
// }

// build maps (no unused vars)
const dbToFrontendMap = new Map<string, string>(
  ALL_GROUPS.map(([frontendName, backendName]) => [backendName, frontendName]),
);

const frontendToDbMap = new Map<string, string>(
  ALL_GROUPS.map(([frontendName, backendName]) => [frontendName, backendName]),
);

// Converts backend group names to frontend display names
function dbGroupsNamesToFrontend(dbGroups: string[]): string[] {
  return dbGroups.map((dbGroupName) => dbToFrontendMap.get(dbGroupName) ?? dbGroupName);
}

// Converts frontend group names to backend database names
function FrontendtoDBName(frontendGroups: string[]): string[] {
  return frontendGroups.map((frontendGroupName) => frontendToDbMap.get(frontendGroupName) ?? frontendGroupName);
}

export default function EditUserGroupsModal({
  open,
  anchorEl,
  onClose,
  onSave,
  currentGroups,
  userId,
}: EditUserGroupsModalProps): JSX.Element {
  // Stores the list of selected groups (frontend format)
  const [selectedGroups, setSelectedGroups] = useState<string[]>(currentGroups);

  useEffect(() => {
    setSelectedGroups(dbGroupsNamesToFrontend(currentGroups));
  }, [currentGroups, open]);

  // Add/remove group from selection
  const handleToggleGroup = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  };

  // Removes a group from the top chips section
  const handleRemoveGroup = (group: string) => {
    setSelectedGroups((prev) => prev.filter((g) => g !== group));
  };

  // Save the selected groups to the backend and close the modal
  const handleSave = async () => {
    const backendGroups = FrontendtoDBName(selectedGroups);
    await usersClient.updateUserGroups(userId, backendGroups);
    onSave(selectedGroups);
    onClose();
  };

  // Cancel and reset to current groups
  const handleCancel = () => {
    setSelectedGroups(currentGroups);
    onClose();
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleCancel}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
      slotProps={{
        paper: {
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
          },
        },
      }}
    >
      <PopoverContent>
        {/* Selected group chips at the top */}
        <SelectedGroupsContainer>
          {selectedGroups.length === 0 ? (
            <CustomTypography
              variant="bodySmall"
              color={corePalette.grey100}
              style={{ fontStyle: 'italic' }}
            >
              No groups selected
            </CustomTypography>
          ) : (
            selectedGroups.map((group) => (
              <CustomChip
                key={group}
                label={group.toUpperCase()}
                colour={corePalette.offBlack100}
                backgroundColour={corePalette.grey30}
                fontWeight="bold"
                size="small"
                onDelete={() => handleRemoveGroup(group)}
                deleteIcon={<X size={12} />}
              />
            ))
          )}
        </SelectedGroupsContainer>

        {/* List of all groups with checkboxes */}
        <GroupsListContainer>
          {ALL_GROUPS.map(([frontendName]) => {
            const isSelected = selectedGroups.includes(frontendName);
            return (
              <GroupItem key={frontendName} selected={isSelected} onClick={() => {}}>
                <Checkbox
                  checked={isSelected}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleToggleGroup(frontendName);
                  }}
                  sx={{
                    padding: 0,
                    marginRight: '12px',
                    '&.Mui-checked': {
                      color: corePalette.green150,
                    },
                  }}
                />
                <CustomTypography
                  variant="bodyRegular"
                  fontWeight={isSelected ? 'medium' : 'regular'}
                  color={corePalette.offBlack100}
                >
                  {frontendName}
                </CustomTypography>
              </GroupItem>
            );
          })}
        </GroupsListContainer>

        {/* Save/Cancel buttons at the bottom */}
        <PopoverFooter>
          <CustomButton variant="subtle" size="small" label="Cancel" onClick={handleCancel} />
          <CustomButton variant="bold" size="small" label="Save" onClick={handleSave} />
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
