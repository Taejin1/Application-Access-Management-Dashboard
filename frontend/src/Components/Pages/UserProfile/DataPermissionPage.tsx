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

interface Study {
  id: string;          // ideally use more specific types instead of 'any'
  name: any;
  accessLevel: string;
  sampleCount: any;
  totalSamples: string;
  firstSampleId: any;
  sampleLists: any;
}

export default function DataPermissionPage(): JSX.Element {
  const [modifiedStudies, setModifiedStudies] = useState<Set<string>>(new Set())
  const [studyChanges, setStudyChanges] = useState<Map<string, StudyChangeData>>(new Map())
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false)
  const [studies, setStudies] = useState<Study[]>([]);
  const { id } = useParams();
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(null);
  const [pendingReadonlyUpdates, setPendingReadonlyUpdates] = useState<Map<string, number>>(new Map())
  const [pendingToggle, setPendingToggle] = useState<Map<string, boolean>>(new Map())

  // real data
  useEffect(() => {
    async function fetchStudies() {
      const userId = id ?? 'your-default-user-id';
      const data = await usersClient.getRolesStudiesSamples(userId);

      console.log('API data:', data);
      const studiesList: Study[] = [];
      data.forEach(role => {
        role.studies.forEach(study => {
          const sampleCount = study.sampleLists?.[0]?.samples?.length || 0;

          // Calculate access level based on is_readonly and sample count
          let accessLevel: string;
          if (sampleCount === 0) {
            accessLevel = 'NO ACCESS';
          } else if (study.is_readonly === 0) {
            accessLevel = 'FULL ACCESS';
          } else {
            accessLevel = 'PARTIAL ACCESS';
          }

          studiesList.push({
            id: study.studyId,
            name: study.studyName,
            accessLevel: accessLevel,
            sampleCount: sampleCount.toString(),
            totalSamples: '50',  // replace with real total if needed
            firstSampleId: study.sampleLists?.[0]?.samples?.[0] ?? '',
            sampleLists: study.sampleLists ?? [],
          });
        });
      });
      setStudies(studiesList);
    }
    fetchStudies();
  }, [id]);

  const handleUpdateSampleAccess = (studyId: string, giveFullAccess: boolean) => {
    setPendingReadonlyUpdates((prev) => {
      const newMap = new Map(prev)
      newMap.set(studyId, giveFullAccess ? 0 : 1)
      return newMap
    })

    setPendingToggle((prev) => {
      const newMap = new Map(prev)
      newMap.set(studyId, giveFullAccess) 
      return newMap
    })

    const newCount = giveFullAccess ? 1 : 0 
    const oldCount = giveFullAccess ? 0 : 1

    setStudyChanges((prev) => {
      const newMap = new Map(prev)
      newMap.set(studyId, {
        oldCount,
        newCount,
        addedSamples: giveFullAccess ? ['all'] : [],
        removedSamples: giveFullAccess ? [] : ['all'],
      })
      return newMap
    })

    setModifiedStudies((prev) => {
      const newSet = new Set(prev)
      newSet.add(studyId)
      return newSet
    })
  }

  const toggleDropdown = (studyId: string) => {
    setExpandedStudyId((prev) => (prev === studyId ? null : studyId))
  }

  // Function to get action buttons based on access level
  const getActionButtons = (accessLevel: string, studyId: string, sampleId: string, handleUpdateSampleAccess: (studyId: string, giveFullAccess: boolean) => void, toggleDropdown: (studyId: string) => void) => {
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
          onClick={() => handleUpdateSampleAccess(studyId, true)}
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
          onClick={() => handleUpdateSampleAccess(studyId, false)}
        />
        <IconButton size='small' onClick={() => toggleDropdown(studyId)}>
          <ChevronDown size={16} color={corePalette.grey100} />
        </IconButton>
      </ActionButtons>
    )
  }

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

  const handleConfirmAccess = async () => {
  const userId = id ?? 'your-default-user-id'
    for (const [studyId, isReadonly] of pendingReadonlyUpdates.entries()) {
      const sampleId = studies.find(s => s.id === studyId)?.firstSampleId ?? ''
      await usersClient.updateUserSample(userId, sampleId, isReadonly)
    }
    setShowConfirmModal(false)
    setPendingReadonlyUpdates(new Map())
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
        {studies.map((study) => (
          <Box key={study.id}>
            <StudyRow>
              <StudyIcon>
                <IconContainer>
                  <Box
                    component="img"
                    src={logoMiniSrc}
                    alt="Study icon"
                    sx={{ width: 20, height: 20 }}
                  />
                </IconContainer>
              </StudyIcon>

              <StudyInfo>
                <CustomTypography
                  variant="bodyRegular"
                  fontWeight="medium"
                  sx={{ color: corePalette.offBlack100 }}
                >
                  {study.name}
                </CustomTypography>

                <StudyDetails>{getAccessDisplay(study)}</StudyDetails>
              </StudyInfo>

              {getActionButtons(
                study.accessLevel,
                study.id,
                study.firstSampleId ?? '',
                handleUpdateSampleAccess,
                (id) => {
                  setExpandedStudyId((prev) => (prev === id ? null : id));
                }
              )}
            </StudyRow>

            {expandedStudyId === study.id && (
              <StudySampleDropdown
                studyName={study.name}
                accessLevel={study.accessLevel}
                sampleCount={study.sampleCount || '0'}
                totalSamples={study.totalSamples || '0'}
                iconSrc={logoMiniSrc}
                onAccessChange={handleAccessChange}
                samples={study.sampleLists?.[0]?.samples ?? []}
                pendingToggle={pendingToggle.get(study.id)}
                clearPendingToggle={() => {
                  setPendingToggle((prev) => {
                    const newMap = new Map(prev)
                    newMap.delete(study.id)
                    return newMap
                  })
                }}
              />
            )}
          </Box>
        ))}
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