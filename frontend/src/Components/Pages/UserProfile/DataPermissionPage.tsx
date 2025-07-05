import { Box, IconButton, styled } from '@mui/material'
import { ChevronDown } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomButton from '../../Common/Button'
import CustomChip from '../../Common/Chip'
import CustomTypography from '../../Common/Typography'
import { corePalette, chipColours } from '../../../Themes/colours'
import logoMiniSrc from '../../Icons/logo_mini.svg'
import StudySampleDropdown from './StudySampleDropdown'
import ConfirmAccessModal from './ConfirmAccessModal'
import { 
  usersClient, 
} from '../apiClients';
import { useParams } from 'react-router-dom'

const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  backgroundColor: corePalette.grey10,
  padding: '32px 32px 0 32px',
  gap: '0px',
  position: 'relative',
  minHeight: 'calc(100vh - 200px)',
})

const StudyRow = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '20px 24px',
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: 8,
  marginBottom: '16px',
})

const StudyIcon = styled(Box)({
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '16px',
  flexShrink: 0,
})

const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  flex: 1,
})

const StudyDetails = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})

const PartialAccessContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  padding: '4px 8px',
  gap: '8px',
})

const ActionButtons = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginLeft: 'auto',
})

const IconContainer = styled(Box)({
  width: 32,
  height: 32,
  borderRadius: 8,
  backgroundColor: '#FFFFFF',
  border: '1px solid #E0E6ED',
  boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

const StickyFooter = styled(Box)<{ visible: boolean }>(({ visible }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: corePalette.white,
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: '16px 32px',
  display: visible ? 'flex' : 'none',
  alignItems: 'center',
  justifyContent: 'space-between',
  zIndex: 1000,
  boxShadow: '0px -4px 16px rgba(0, 0, 0, 0.1)',
}))

const UpdatesContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})

const ChipsContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap',
})

const FooterActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})

const StudyChip = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 8px',
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  border: `1px solid ${corePalette.grey50}`,
})

const StudyChipIcon = styled(Box)({
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  backgroundColor: '#FFFFFF',
  border: '1px solid #E0E6ED',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

// type AccessLevel = 'FULL ACCESS' | 'PARTIAL ACCESS' | 'NO ACCESS'

interface StudyData {
  id: string
  name: string
  // accessLevel: AccessLevel
  accessLevel: string
  sampleCount?: string
  totalSamples?: string
}

interface StudyChangeData {
  oldCount: number
  newCount: number
  addedSamples: string[]
  removedSamples: string[]
}

// Mock Data
const mockStudies: StudyData[] = [
  {
    id: '1',
    name: 'ZERO2',
    accessLevel: 'PARTIAL ACCESS',
    sampleCount: '200',
    totalSamples: '1200',
  },
  {
    id: '2',
    name: 'Prism',
    accessLevel: 'PARTIAL ACCESS',
    sampleCount: '200',
    totalSamples: '1200',
  },
  {
    id: '3',
    name: 'TARGET',
    accessLevel: 'FULL ACCESS',
  },
  {
    id: '4',
    name: 'TELETHONKIDS',
    accessLevel: 'NO ACCESS',
  },
  {
    id: '5',
    name: '(Study name)',
    accessLevel: 'NO ACCESS',
  },
]

// Function to get access display based on access level
const getAccessDisplay = (study: StudyData) => {
  const { accessLevel, sampleCount, totalSamples } = study

  if (accessLevel === 'PARTIAL ACCESS' && sampleCount && totalSamples) {
    return (
      <PartialAccessContainer>
        <CustomTypography
          variant='bodySmall'
          fontWeight='bold'
          sx={{
            color: corePalette.grey200,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {accessLevel}
        </CustomTypography>
        <CustomTypography
          variant='bodySmall'
          fontWeight='bold'
          sx={{
            color: corePalette.grey200,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {sampleCount}/{totalSamples} SAMPLES
        </CustomTypography>
      </PartialAccessContainer>
    )
  }

  switch (accessLevel) {
    case 'FULL ACCESS':
      return (
        <CustomChip
          label={accessLevel}
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight='bold'
          size='small'
        />
      )
    case 'NO ACCESS':
      return (
        <CustomChip
          label={accessLevel}
          colour={corePalette.red200}
          backgroundColour={corePalette.red10}
          fontWeight='bold'
          size='small'
        />
      )
    default:
      return null
  }
}

// Function to get action buttons based on access level
const getActionButtons = (accessLevel: string) => {
  const hasFullAccess = accessLevel === 'FULL ACCESS'
  const hasNoAccess = accessLevel === 'NO ACCESS'

  return (
    <ActionButtons>
      {/* Full Access button, disabled if already has full access */}
      <CustomButton
        variant={hasFullAccess ? 'subtle' : 'outline'}
        size='small'
        label='Give full access'
        disabled={hasFullAccess}
        sx={{
          color: hasFullAccess ? corePalette.grey100 : corePalette.green150,
          borderColor: hasFullAccess ? corePalette.grey50 : corePalette.green150,
          backgroundColor: hasFullAccess ? corePalette.grey30 : 'transparent',
          '&:hover': {
            backgroundColor: hasFullAccess ? corePalette.grey30 : corePalette.green10,
            borderColor: hasFullAccess ? corePalette.grey50 : corePalette.green200,
            color: hasFullAccess ? corePalette.grey100 : corePalette.green200,
          },
        }}
      />
      {/* Revoke Access button, disabled if already has no access */}
      <CustomButton
        variant='outline'
        size='small'
        label='Revoke access'
        disabled={hasNoAccess}
        sx={{
          color: hasNoAccess ? corePalette.grey100 : corePalette.red200,
          borderColor: hasNoAccess ? corePalette.grey50 : corePalette.red200,
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: hasNoAccess ? 'transparent' : corePalette.red10,
            borderColor: hasNoAccess ? corePalette.grey50 : corePalette.red300,
            color: hasNoAccess ? corePalette.grey100 : corePalette.red300,
          },
        }}
      />
      <IconButton size='small'>
        <ChevronDown size={16} color={corePalette.grey100} />
      </IconButton>
    </ActionButtons>
  )
}

interface Study {
  id: any;          // ideally use more specific types instead of 'any'
  name: any;
  accessLevel: string;
  sampleCount: any;
  totalSamples: string;
}

export default function DataPermissionPage(): JSX.Element {
  const [modifiedStudies, setModifiedStudies] = useState<Set<string>>(new Set())
  const [studyChanges, setStudyChanges] = useState<Map<string, StudyChangeData>>(new Map())
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false)
  const [studies, setStudies] = useState<Study[]>([]);
  const { id } = useParams();

  useEffect(() => {
    async function fetchStudies() {
      const userId = id ?? '0159803e-ce66-46aa-ac6a-a5a543f7feef';
      const data = await usersClient.getRolesStudiesSamples(userId);
      console.log(data)
      // Flatten and format as needed for your UI
      const studiesList: Study[] = [];
      data.forEach(role => {
        role.studies.forEach(study => {
          studiesList.push({
            id: study.studyId,
            name: study.studyName,
            accessLevel: study.sampleLists && study.sampleLists.length > 0
              ? 'PARTIAL ACCESS'
              : 'NO ACCESS',
            sampleCount: study.sampleLists ? study.sampleLists[0]?.samples.length.toString() : '0',
            totalSamples: '50', // hardcoded 
          });
        });
      });
      setStudies(studiesList);
    }
    fetchStudies();
  }, []);

  useEffect(() => {
    async function updateUserSample() {
      try {
        const userId = id ?? '0159803e-ce66-46aa-ac6a-a5a543f7feef';
        const sampleId = 'WR17V8E7_T_2CB419F5_R';
        const result = await usersClient.updateUserSample(userId, sampleId);
        console.log('Updated User Sample:', result);
      } catch (error) {
        console.error('Failed to update user sample:', error);
      }
    }
    updateUserSample();
  }, []);

  // Handler for access changes in the studies dropdown
  const handleAccessChange = (studyName: string, hasChanges: boolean, changeData?: StudyChangeData) => {
    setModifiedStudies((prev) => {
      const newSet = new Set(prev)
      if (hasChanges) {
        newSet.add(studyName)
      } else {
        newSet.delete(studyName)
      }
      return newSet
    })

    setStudyChanges((prev) => {
      const newMap = new Map(prev)
      if (hasChanges && changeData) {
        newMap.set(studyName, changeData)
      } else {
        newMap.delete(studyName)
      }
      return newMap
    })
  }

  // Handler for resetting all changes
  const handleResetAllChanges = () => {
    setModifiedStudies(new Set())
    setStudyChanges(new Map())
  }

  // Handler for updating access
  const handleUpdateAccess = () => {
    setShowConfirmModal(true)
  }

  const handleConfirmAccess = () => {
    console.log('Access confirmed and updated')
    setShowConfirmModal(false)
    setModifiedStudies(new Set())
    setStudyChanges(new Map())
  }

  const handleCancelConfirm = () => {
    setShowConfirmModal(false)
  }

  // Type for study change modal data
  type StudyChangeModalData = {
    id: string
    name: string
    icon: string
    oldCount: number
    newCount: number
    addedSamples: string[]
    removedSamples: string[]
  }
  
  // Get the study changes for the modal
  const getStudyChangesForModal = (): StudyChangeModalData[] => {
    const changes: StudyChangeModalData[] = []
  
    for (const [studyName, changeData] of studyChanges.entries()) {
      changes.push({
        id: studyName.toLowerCase(),
        name: studyName,
        icon: logoMiniSrc,
        oldCount: changeData.oldCount,
        newCount: changeData.newCount,
        addedSamples: changeData.addedSamples,
        removedSamples: changeData.removedSamples,
      })
    }
  
    return changes
  }

  return (
    <>
      <PageContainer>
        {studies.map((study) => {
          // ZERO2 dropdown functionality
          if (study.name === 'ZERO2') {
            return (
              <StudySampleDropdown
                key={study.id}
                studyName={study.name}
                accessLevel={study.accessLevel}
                sampleCount={study.sampleCount || '0'}
                totalSamples={study.totalSamples || '0'}
                iconSrc={logoMiniSrc}
                onAccessChange={handleAccessChange}
              />
            )
          }

          // Other studies are static rows
          return (
            <StudyRow key={study.id}>
              <StudyIcon>
                <IconContainer>
                  <Box component='img' src={logoMiniSrc} alt='Study icon' sx={{ width: 20, height: 20 }} />
                </IconContainer>
              </StudyIcon>
              <StudyInfo>
                <CustomTypography variant='bodyRegular' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
                  {study.name}
                </CustomTypography>

                <StudyDetails>{getAccessDisplay(study)}</StudyDetails>
              </StudyInfo>

              {getActionButtons(study.accessLevel)}
            </StudyRow>
          )
        })}
      </PageContainer>

      <StickyFooter visible={modifiedStudies.size > 0}>
        <UpdatesContainer>
          <CustomTypography variant='bodyRegular' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
            Updates made to:
          </CustomTypography>
          <ChipsContainer>
            {Array.from(modifiedStudies).map((studyName) => (
              <StudyChip key={studyName}>
                <StudyChipIcon>
                  <Box component='img' src={logoMiniSrc} alt='Study icon' sx={{ width: 12, height: 12 }} />
                </StudyChipIcon>
                <CustomTypography variant='bodySmall' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
                  {studyName}
                </CustomTypography>
              </StudyChip>
            ))}
          </ChipsContainer>
        </UpdatesContainer>

        <FooterActions>
          <CustomButton
            variant='subtle'
            size='small'
            label='Reset all changes'
            onClick={handleResetAllChanges}
            sx={{
              color: corePalette.grey200,
              backgroundColor: corePalette.grey30,
              '&:hover': {
                backgroundColor: corePalette.grey50,
              },
            }}
          />
          <CustomButton variant='bold' size='small' label='Update access' onClick={handleUpdateAccess} />
        </FooterActions>
      </StickyFooter>
      <ConfirmAccessModal
        open={showConfirmModal}
        onClose={handleCancelConfirm}
        onConfirm={handleConfirmAccess}
        studyChanges={getStudyChangesForModal()}
      />
    </>
  )
}