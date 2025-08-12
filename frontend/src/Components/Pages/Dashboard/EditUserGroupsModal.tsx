import { Popover, Box, Checkbox, styled } from '@mui/material';
import vectorSrcImp from '../../Icons/Vector.svg';
import { useState, useEffect } from 'react';
import CustomButton from '../../Common/Button';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { ScrollableSection } from '../../Common/ScrollableSection';
import { corePalette } from '../../../Themes/colours';
import type { JSX } from 'react/jsx-runtime';
import { usersClient, groupsClient } from '../apiClients';

const PopoverContent = styled(Box)({
  width: '400px',
  maxHeight: '500px',
  backgroundColor: corePalette.white,
  borderRadius: '12px',
  boxShadow: ' 0 12px 28px 0 rgba(18, 47, 92, 0.12)',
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

export default function EditUserGroupsModal({
  open,
  anchorEl,
  onClose,
  onSave,
  currentGroups,
  userId,
}: EditUserGroupsModalProps): JSX.Element {
  const [selectedGroups, setSelectedGroups] = useState<string[]>(currentGroups);
  const [groups, setGroups] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const allGroups = await groupsClient.getAllGroups();
        const groupNames = allGroups.map((group) => group.name);
        setGroups(groupNames);
      } catch (error) {
        console.error('API call failed:', error);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    setSelectedGroups(currentGroups);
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
    await usersClient.updateUserGroups(userId, selectedGroups);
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
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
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
                sx={{ gap: '4px' }}
                onDelete={() => handleRemoveGroup(group)}
                deleteIcon={
                  <Box
                    component="img"
                    src={vectorSrcImp}
                    alt="remove"
                    sx={{ width: 16, height: 16 }}
                  />
                }
              />
            ))
          )}
        </SelectedGroupsContainer>

        {/* Scrollable list of groups */}
        <ScrollableSection style={{ maxHeight: 280, width: '100%' }}>
          <Box>
            {groups.map((group) => {
              const isSelected = selectedGroups.includes(group);
              return (
                <GroupItem
                  key={group}
                  selected={isSelected}
                  onClick={() => handleToggleGroup(group)}
                >
                  <Checkbox
                    onClick={(e) => e.stopPropagation()}
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleToggleGroup(group);
                    }}
                    sx={{
                      padding: 0,
                      marginRight: '12px',
                      '&.Mui-checked': { color: corePalette.green150 },
                    }}
                  />
                  <CustomTypography
                    variant="bodyRegular"
                    fontWeight={isSelected ? 'medium' : 'regular'}
                    color={corePalette.offBlack100}
                  >
                    {group}
                  </CustomTypography>
                </GroupItem>
              );
            })}
          </Box>
        </ScrollableSection>

        {/* Footer */}
        <PopoverFooter>
          <CustomButton variant="subtle" size="small" label="Cancel" onClick={handleCancel} />
          <CustomButton variant="bold" size="small" label="Save" onClick={handleSave} />
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
