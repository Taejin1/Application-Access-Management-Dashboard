import { Dialog, DialogContent, DialogActions, Box, Checkbox, styled, Chip } from '@mui/material'
import { X } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomButton from '../../Common/Button'
import CustomTypography from '../../Common/Typography'
import { corePalette } from '../../../Themes/colours'
import type { JSX } from 'react/jsx-runtime'
import { usersClient } from '../apiClients'

const StyledDialog = styled(Dialog)({
  '& .MuiDialog-paper': {
    borderRadius: '16px',
    maxWidth: '480px',
    width: '480px',
    margin: '32px',
    maxHeight: '80vh',
  },
})

const StyledDialogContent = styled(DialogContent)({
  padding: '20px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
})

const StyledDialogActions = styled(DialogActions)({
  padding: '16px 20px 20px 20px',
  gap: '16px',
  justifyContent: 'flex-end',
})

const SelectedGroupsContainer = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  padding: '10px',
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '8px',
  backgroundColor: corePalette.white,
  minHeight: '56px',
  alignItems: 'center',
})

const GroupsListContainer = styled(Box)({
  maxHeight: '300px',
  overflowY: 'auto',
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '8px',
  backgroundColor: corePalette.white,
})

const GroupItem = styled(Box)<{ selected?: boolean }>(({ selected }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: '12px 16px',
  backgroundColor: selected ? '#E8F5E8' : 'transparent',
  borderBottom: selected ? 'none' : `1px solid ${corePalette.grey30}`,
  margin: selected ? '2px 0' : '0',
  '&:last-child': {
    borderBottom: 'none',
  },
  '&:hover': {
    backgroundColor: selected ? '#E8F5E8' : corePalette.grey10,
  },
}))

const StyledCheckbox = styled(Checkbox)<{ checked?: boolean }>(({ checked }) => ({
  padding: 0,
  marginRight: '12px',
  width: '24px',
  height: '24px',
  border: `2px solid ${checked ? corePalette.green150 : corePalette.grey100}`,
  borderRadius: '4px',
  backgroundColor: checked ? corePalette.green150 : 'transparent',
  '&:hover': {
    backgroundColor: checked ? corePalette.green150 : 'transparent',
  },
  '& .MuiSvgIcon-root': {
    display: 'none',
  },
  '&::after': {
    content: checked ? '""' : 'none',
    position: 'absolute',
    left: '7px',
    top: '3px',
    width: '6px',
    height: '12px',
    border: `solid ${corePalette.white}`,
    borderWidth: '0 2px 2px 0',
    transform: 'rotate(45deg)',
  },
}))

const RemovableChip = styled(Chip)({
  backgroundColor: corePalette.grey30,
  color: corePalette.offBlack100,
  fontWeight: 700,
  fontSize: '12px',
  borderRadius: '6px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  height: '32px',
  '& .MuiChip-deleteIcon': {
    color: corePalette.white,
    fontSize: '14px',
    backgroundColor: corePalette.offBlack100,
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    margin: '0 4px 0 2px',
    '&:hover': {
      backgroundColor: corePalette.offBlack100,
      color: corePalette.white,
    },
  },
})

interface EditUserGroupsModalProps {
  open: boolean
  onClose: () => void
  onSave: (selectedGroups: string[]) => void
  currentGroups: string[]
  userName: string
  userId: string 
}

// Frontend display names, db names 
const ALL_GROUPS = [
  ["Curator", "Curators"],
  ["Admin", "Admins"],
  ["Clinician", "Clinicians"],
  ["Superuser", "Superusers"],
  ["Viewer", "Viewers"],
  ["DAC", "DACs"],
  ["MTB Chair", "MTBChairs"],
  ["PDTC", "PDTCUsers"],
  ["Molecular Oncologist", "MolecularOncologists"],
  ["Cancer Geneticist", "CancerGeneticists"],
  ["Clinical Fellow", "ClinicalFellows"],
  ["Reviewer", "Reviewers"],
  ["MRD", "MRD"],
  ["App Viewer", "AppViewer"],
];

function dbGroupsNamesToFrontend(dbGroups: string[]): string[] {

  const frontendGroupNames = dbGroups.map(groupname => {
    //  from ALL_GROUPS find the frontend name that matches the db name
    const match = ALL_GROUPS.find(([_, dbName]) => {
      return dbName === groupname;
    });
    if (match) {
      return match[0]; 
    } else {
      return groupname
    }
  });
  return frontendGroupNames;
}


function FrontendtoDBName(frontendGroups: string[]): string[] {

  const dbGroupNames = frontendGroups.map(groupname => {
    //  from ALL_GROUPS find the db name that matches the frontend name
    const match = ALL_GROUPS.find(([frontName, _]) => {
      return frontName === groupname;
    });
    if (match) {
      return match[1]; 
    } else {
      return groupname
    }
  });
  return dbGroupNames;
}

export default function EditUserGroupsModal({
  open,
  onClose,
  onSave,
  currentGroups,
  userName,
  userId
}: EditUserGroupsModalProps): JSX.Element {
  const [selectedGroups, setSelectedGroups] = useState<string[]>(currentGroups)

  useEffect(() => {
    setSelectedGroups(dbGroupsNamesToFrontend(currentGroups));
  }, [currentGroups, open])

  const handleToggleGroup = (group: string) => {
    setSelectedGroups((prev) => (prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]))
  }

  const handleRemoveGroup = (group: string) => {
    setSelectedGroups((prev) => prev.filter((g) => g !== group))
  }

  const handleSave = async () => {
    const backendGroups = FrontendtoDBName(selectedGroups)
    await usersClient.updateUserGroups(userId, backendGroups);
    onSave(selectedGroups);
    onClose();
  };

  const handleCancel = () => {
    setSelectedGroups(currentGroups)
    onClose()
  }

  return (
    <StyledDialog open={open} onClose={handleCancel} maxWidth={false}>
      <StyledDialogContent>
        <SelectedGroupsContainer>
          {selectedGroups.length === 0 ? (
            <CustomTypography variant='bodySmall' color={corePalette.grey100} style={{ fontStyle: 'italic' }}>
              No groups selected
            </CustomTypography>
          ) : (
            selectedGroups.map((group) => (
              <RemovableChip
                key={group}
                label={group.toUpperCase()}
                onDelete={() => handleRemoveGroup(group)}
                deleteIcon={<X size={12} />}
              />
            ))
          )}
        </SelectedGroupsContainer>

        <GroupsListContainer>
          {ALL_GROUPS.map(([frontendName, _]) => {
            const isSelected = selectedGroups.includes(frontendName)
            return (
              <GroupItem key={frontendName} selected={isSelected}>
                <StyledCheckbox checked={isSelected} onChange={() => handleToggleGroup(frontendName)} />
                <CustomTypography
                  variant='bodyRegular'
                  fontWeight={isSelected ? 'medium' : 'regular'}
                  color={corePalette.offBlack100}
                >
                  {frontendName}
                </CustomTypography>
              </GroupItem>
            )
          })}
        </GroupsListContainer>
      </StyledDialogContent>

      <StyledDialogActions>
        <CustomButton variant='subtle' size='small' label='Cancel' onClick={handleCancel} />
        <CustomButton variant='bold' size='small' label='Save' onClick={handleSave} />
      </StyledDialogActions>
    </StyledDialog>
  )
}