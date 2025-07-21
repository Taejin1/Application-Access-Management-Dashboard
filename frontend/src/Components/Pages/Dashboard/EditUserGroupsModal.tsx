import { Popover, Box, Checkbox, styled } from '@mui/material'
import { X } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomButton from '../../Common/Button'
import CustomTypography from '../../Common/Typography'
import CustomChip from '../../Common/Chip'
import { corePalette } from '../../../Themes/colours'
import type { JSX } from 'react/jsx-runtime'
import { usersClient } from '../apiClients'

const PopoverContent = styled(Box)({
  width: '400px',
  maxHeight: '500px',
  backgroundColor: corePalette.white,
  borderRadius: '12px',
  boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.12)',
  overflow: 'hidden',
})

const SelectedGroupsContainer = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  padding: '16px 20px',
  backgroundColor: corePalette.grey10,
  borderBottom: `1px solid ${corePalette.grey30}`,
  minHeight: '60px',
  alignItems: 'center',
})

const GroupsListContainer = styled(Box)({
  maxHeight: '280px',
  overflowY: 'auto',
  padding: '8px 0',
})

const GroupItem = styled(Box)<{ selected?: boolean }>(({ selected }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: '12px 20px',
  backgroundColor: selected ? corePalette.green10 : 'transparent',
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: selected ? corePalette.green10 : corePalette.grey10,
  },
}))

const PopoverFooter = styled(Box)({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  padding: '16px 20px',
  borderTop: `1px solid ${corePalette.grey30}`,
  backgroundColor: corePalette.white,
})

interface EditUserGroupsModalProps {
  open: boolean
  anchorEl: HTMLElement | null
  onClose: () => void
  onSave: (selectedGroups: string[]) => void
  currentGroups: string[]
  userId: string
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
]

function dbGroupsNamesToFrontend(dbGroups: string[]): string[] {
  const frontendGroupNames = dbGroups.map((groupname) => {
    const match = ALL_GROUPS.find(([_, dbName]) => {
      return dbName === groupname
    })
    if (match) {
      return match[0]
    } else {
      return groupname
    }
  })
  return frontendGroupNames
}

function FrontendtoDBName(frontendGroups: string[]): string[] {
  const dbGroupNames = frontendGroups.map((groupname) => {
    const match = ALL_GROUPS.find(([frontName, _]) => {
      return frontName === groupname
    })
    if (match) {
      return match[1]
    } else {
      return groupname
    }
  })
  return dbGroupNames
}

export default function EditUserGroupsModal({
  open,
  anchorEl,
  onClose,
  onSave,
  currentGroups,
  userId,
}: EditUserGroupsModalProps): JSX.Element {
  const [selectedGroups, setSelectedGroups] = useState<string[]>(currentGroups)

  useEffect(() => {
    setSelectedGroups(dbGroupsNamesToFrontend(currentGroups))
  }, [currentGroups, open])

  const handleToggleGroup = (group: string) => {
    setSelectedGroups((prev) => (prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]))
  }

  const handleRemoveGroup = (group: string) => {
    setSelectedGroups((prev) => prev.filter((g) => g !== group))
  }

  const handleSave = async () => {
    const backendGroups = FrontendtoDBName(selectedGroups)
    await usersClient.updateUserGroups(userId, backendGroups)
    onSave(selectedGroups)
    onClose()
  }

  const handleCancel = () => {
    setSelectedGroups(currentGroups)
    onClose()
  }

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
        <SelectedGroupsContainer>
          {selectedGroups.length === 0 ? (
            <CustomTypography variant='bodySmall' color={corePalette.grey100} style={{ fontStyle: 'italic' }}>
              No groups selected
            </CustomTypography>
          ) : (
            selectedGroups.map((group) => (
              <CustomChip
                key={group}
                label={group.toUpperCase()}
                colour={corePalette.offBlack100}
                backgroundColour={corePalette.grey30}
                fontWeight='bold'
                size='small'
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
              <GroupItem key={frontendName} selected={isSelected} onClick={() => {}}>
                <Checkbox
                  checked={isSelected}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleToggleGroup(frontendName)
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

        <PopoverFooter>
          <CustomButton variant='subtle' size='small' label='Cancel' onClick={handleCancel} />
          <CustomButton variant='bold' size='small' label='Save' onClick={handleSave} />
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  )
}