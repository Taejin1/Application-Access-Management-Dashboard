import { Box, IconButton, styled, InputAdornment, OutlinedInput } from '@mui/material'
import { ChevronDown, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomButton from '../../Common/Button'
import CustomChip from '../../Common/Chip'
import CustomTypography from '../../Common/Typography'
import { corePalette, chipColours } from '../../../Themes/colours'
import logoMiniSrc from '../../Icons/logo_mini.svg'
import StudySampleDropdown from './StudySampleDropdown'
import ConfirmAccessModal from './ConfirmAccessModal'
import { usersClient } from '../apiClients'
import { useParams } from 'react-router-dom'

const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  backgroundColor: corePalette.grey10,
  padding: '32px 32px 0 32px',
  gap: '24px',
  position: 'relative',
  minHeight: 'calc(100vh - 200px)',
})

const SearchContainer = styled(Box)({
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  marginBottom: '8px',
})

const SearchInput = styled(OutlinedInput)({
  width: '33.333%',
  height: '50px',
  backgroundColor: corePalette.white,
  '& .MuiOutlinedInput-input': {
    padding: '8px 12px',
    fontSize: '14px',
    textAlign: 'left',
    '&::placeholder': {
      color: corePalette.grey100,
    },
  },
  '& .MuiInputAdornment-root': {
    alignSelf: 'center',
    marginRight: '8px',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    border: `1px solid ${corePalette.grey50}`,
  },
})

const StudyAccordionContainer = styled(Box)({
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: 8,
  marginBottom: '16px',
  overflow: 'hidden',
})

const StudyRow = styled(Box)<{ clickable?: boolean }>(({ clickable }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '20px 24px',
  border: `1px solid ${corePalette.grey50}`,
  borderTopLeftRadius: '8px',
  borderTopRightRadius: '8px',
  cursor: clickable ? 'pointer' : 'default',
  '&:hover': {
    backgroundColor: clickable ? corePalette.grey10 : 'transparent',
  },
}))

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
  padding: '20px 32px',
  display: visible ? 'flex' : 'none',
  alignItems: 'center',
  justifyContent: 'space-between',
  zIndex: 1000,
  boxShadow: '0px -4px 16px rgba(0, 0, 0, 0.1)',
  minHeight: '80px',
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
  padding: '12px 16px',
  border: '2px solid #FFC107',
  borderRadius: '8px',
  backgroundColor: 'transparent',
  boxShadow: '0 0 0 4px rgba(255, 193, 7, 0.1)',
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

interface StudyData {
  id: string
  name: string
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

const getAccessDisplay = (study: StudyData, pendingAccessLevel?: string) => {
  const displayAccessLevel = pendingAccessLevel || study.accessLevel
  const { sampleCount, totalSamples } = study

  if (displayAccessLevel === 'PARTIAL ACCESS' && sampleCount && totalSamples) {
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
          {displayAccessLevel}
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

  switch (displayAccessLevel) {
    case 'FULL ACCESS':
      return (
        <CustomChip
          label={displayAccessLevel}
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight='bold'
          size='small'
        />
      )
    case 'NO ACCESS':
      return (
        <CustomChip
          label={displayAccessLevel}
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
  id: string
  name: any
  accessLevel: string
  sampleCount: any
  totalSamples: string
  firstSampleId: any
  sampleLists: any
}

const DataPermissionPage = (): JSX.Element => {
  const [modifiedStudies, setModifiedStudies] = useState<Set<string>>(new Set())
  const [studyChanges, setStudyChanges] = useState<Map<string, StudyChangeData>>(new Map())
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false)
  const [studies, setStudies] = useState<Study[]>([])
  const { id } = useParams()
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(null)
  const [pendingReadonlyUpdates, setPendingReadonlyUpdates] = useState<Map<string, number>>(new Map())
  const [pendingToggle, setPendingToggle] = useState<Map<string, boolean>>(new Map())
  const [pendingAccessLevels, setPendingAccessLevels] = useState<Map<string, string>>(new Map())
  const [searchValue, setSearchValue] = useState('')
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  useEffect(() => {
    async function fetchStudies() {
      const userId = id ?? 'your-default-user-id'
      const data = await usersClient.getRolesStudiesSamples(userId)

      const studiesList: Study[] = []
      data.forEach((role) => {
        role.studies.forEach((study) => {
          const totalSampleCount = study.sampleLists?.[0]?.samples?.length || 0
          const userSelectedCount = study.sampleLists?.[0]?.samples?.filter((s: any) => s.selected).length || 0

          let accessLevel: string
          if (userSelectedCount === 0) {
            accessLevel = 'NO ACCESS'
          } else if (userSelectedCount === totalSampleCount) {
            accessLevel = 'FULL ACCESS'
          } else {
            accessLevel = 'PARTIAL ACCESS'
          }

          studiesList.push({
            id: study.studyId,
            name: study.studyName,
            accessLevel,
            sampleCount: userSelectedCount.toString(),
            totalSamples: totalSampleCount.toString(),
            firstSampleId: study.sampleLists?.[0]?.samples?.[0]?.id ?? '',
            sampleLists: study.sampleLists ?? [],
          })
        })
      })
      setStudies(studiesList)
    }
    fetchStudies()
  }, [id, refreshTrigger])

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

    setPendingAccessLevels((prev) => {
      const newMap = new Map(prev)
      newMap.set(studyId, giveFullAccess ? 'FULL ACCESS' : 'NO ACCESS')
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

  const handleResetStudy = (studyId: string) => {
    setPendingReadonlyUpdates((prev) => {
      const newMap = new Map(prev)
      newMap.delete(studyId)
      return newMap
    })
    setPendingToggle((prev) => {
      const newMap = new Map(prev)
      newMap.delete(studyId)
      return newMap
    })
    setPendingAccessLevels((prev) => {
      const newMap = new Map(prev)
      newMap.delete(studyId)
      return newMap
    })
    setStudyChanges((prev) => {
      const newMap = new Map(prev)
      newMap.delete(studyId)
      return newMap
    })
    setModifiedStudies((prev) => {
      const newSet = new Set(prev)
      newSet.delete(studyId)
      return newSet
    })
  }

  const toggleDropdown = (studyId: string) => {
    setExpandedStudyId((prev) => (prev === studyId ? null : studyId))
  }

  const getActionButtons = (accessLevel: string, studyId: string, sampleId: string, hasChanges: boolean) => {
    const pendingLevel = pendingAccessLevels.get(studyId)
    const currentLevel = pendingLevel || accessLevel
    const hasFullAccess = currentLevel === 'FULL ACCESS'
    const hasNoAccess = currentLevel === 'NO ACCESS'

    return (
      <ActionButtons onClick={(e) => e.stopPropagation()}>
        {hasChanges && (
          <CustomButton
            variant='text'
            size='small'
            label='Reset'
            onClick={() => handleResetStudy(studyId)}
            sx={{
              color: corePalette.grey100,
              '&:hover': {
                backgroundColor: corePalette.grey30,
              },
            }}
          />
        )}

        <CustomButton
          variant='outline'
          size='small'
          label='Give full access'
          disabled={hasFullAccess}
          sx={{
            color: hasFullAccess ? corePalette.grey100 : corePalette.green150,
            borderColor: hasFullAccess ? corePalette.grey50 : corePalette.green150,
            backgroundColor: corePalette.white,
            '&:hover': {
              backgroundColor: hasFullAccess ? corePalette.white : corePalette.green10,
              borderColor: hasFullAccess ? corePalette.grey50 : corePalette.green200,
              color: hasFullAccess ? corePalette.grey100 : corePalette.green200,
            },
            '&:disabled': {
              backgroundColor: corePalette.white,
              borderColor: corePalette.grey50,
              color: corePalette.grey100,
            },
          }}
          onClick={() => handleUpdateSampleAccess(studyId, true)}
        />

        <CustomButton
          variant='outline'
          size='small'
          label='Revoke access'
          disabled={hasNoAccess}
          sx={{
            color: hasNoAccess ? corePalette.grey100 : corePalette.red200,
            borderColor: hasNoAccess ? corePalette.grey50 : corePalette.red200,
            backgroundColor: corePalette.white,
            '&:hover': {
              backgroundColor: hasNoAccess ? corePalette.white : corePalette.red10,
              borderColor: hasNoAccess ? corePalette.grey50 : corePalette.red300,
              color: hasNoAccess ? corePalette.grey100 : corePalette.red300,
            },
            '&:disabled': {
              backgroundColor: corePalette.white,
              borderColor: corePalette.grey50,
              color: corePalette.grey100,
            },
          }}
          onClick={() => handleUpdateSampleAccess(studyId, false)}
        />

        <IconButton size='small' onClick={() => toggleDropdown(studyId)}>
          <ChevronDown
            size={16}
            color={corePalette.grey100} //todo: fix color
            style={{
              transform: expandedStudyId === studyId ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </IconButton>
      </ActionButtons>
    )
  }

  const handleAccessChange = (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => {
    setModifiedStudies((prev) => {
      const newSet = new Set(prev)
      if (hasChanges) {
        newSet.add(studyId)
      } else {
        newSet.delete(studyId)
      }
      return newSet
    })

    setStudyChanges((prev) => {
      const newMap = new Map(prev)
      if (hasChanges && changeData) {
        newMap.set(studyId, changeData)
      } else {
        newMap.delete(studyId)
      }
      return newMap
    })
  }

  const handleResetAllChanges = () => {
    setModifiedStudies(new Set())
    setStudyChanges(new Map())
    setPendingReadonlyUpdates(new Map())
    setPendingToggle(new Map())
    setPendingAccessLevels(new Map())
  }

  const handleUpdateAccess = () => {
    setShowConfirmModal(true)
  }

  const handleConfirmAccess = async () => {
    const userId = id ?? 'your-default-user-id'
    for (const [studyId] of pendingReadonlyUpdates.entries()) {
      const study = studies.find((s) => s.id === studyId)
      if (!study) continue

    const samplesToUpdate = study.sampleLists?.[0]?.samples
      ?.map((sample: any) => {
        const isSelected = pendingToggle.has(studyId)
          ? pendingToggle.get(studyId)!
          : sample.selected;
        const newReadonly = isSelected ? 0 : 1;

        if (sample.is_readonly !== newReadonly) {
          return {
            biosample_id: sample.id,
            is_readonly: newReadonly,
          };
        }
        return null;
      })
      .filter(Boolean) || [];

      await usersClient.updateUserSampleAccess(userId, studyId, samplesToUpdate)
    }

    setShowConfirmModal(false)
    setPendingReadonlyUpdates(new Map())
    setModifiedStudies(new Set())
    setStudyChanges(new Map())
    setPendingAccessLevels(new Map())
    setPendingToggle(new Map())
    setRefreshTrigger(prev => prev + 1)
  }

  const handleCancelConfirm = () => {
    setShowConfirmModal(false)
  }

  type StudyChangeModalData = {
    id: string
    name: string
    icon: string
    oldCount: number
    newCount: number
    addedSamples: string[]
    removedSamples: string[]
  }

  const getStudyChangesForModal = (): StudyChangeModalData[] => {
    const changes: StudyChangeModalData[] = []

    for (const [studyId, changeData] of studyChanges.entries()) {
      const study = studies.find((s) => s.id === studyId)
      if (study) {
        changes.push({
          id: studyId.toLowerCase(),
          name: study.name,
          icon: logoMiniSrc,
          oldCount: changeData.oldCount,
          newCount: changeData.newCount,
          addedSamples: changeData.addedSamples,
          removedSamples: changeData.removedSamples,
        })
      }
    }

    return changes
  }

  return (
    <>
      <PageContainer>
        <SearchContainer>
          <SearchInput
            placeholder='Search patient ID or Sample ID'
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            startAdornment={
              <InputAdornment position='start'>
                <Search size={20} color={corePalette.grey100} />
              </InputAdornment>
            }
          />
        </SearchContainer>

        {studies.map((study) => {
          const hasChanges = modifiedStudies.has(study.id)
          const pendingLevel = pendingAccessLevels.get(study.id)

          return (
            <StudyAccordionContainer key={study.id}>
              <StudyRow clickable={true} onClick={() => toggleDropdown(study.id)}>
                <StudyIcon>
                  <IconContainer>
                    <Box component='img' src={logoMiniSrc} alt='Study icon' sx={{ width: 20, height: 20 }} />
                  </IconContainer>
                </StudyIcon>

                <StudyInfo>
                  <CustomTypography variant='bodyRegular' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
                    {study.name}
                  </CustomTypography>

                  <StudyDetails>{getAccessDisplay(study, pendingLevel)}</StudyDetails>
                </StudyInfo>

                {getActionButtons(study.accessLevel, study.id, study.firstSampleId ?? '', hasChanges)}
              </StudyRow>

              {expandedStudyId === study.id && (
                <StudySampleDropdown
                  studyId={study.id}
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
            </StudyAccordionContainer>
          )
        })}
      </PageContainer>

      <StickyFooter visible={modifiedStudies.size > 0}>
        <UpdatesContainer>
          <CustomTypography variant='bodyRegular' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
            Updates made to:
          </CustomTypography>
          <ChipsContainer>
            {Array.from(modifiedStudies).map((studyId) => {
              const study = studies.find((s) => s.id === studyId)
              if (study) {
                return (
                  <StudyChip key={studyId}>
                    <StudyChipIcon>
                      <Box component='img' src={logoMiniSrc} alt='Study icon' sx={{ width: 12, height: 12 }} />
                    </StudyChipIcon>
                    <CustomTypography variant='bodySmall' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
                      {study.name}
                    </CustomTypography>
                  </StudyChip>
                )
              }
              return null
            })}
          </ChipsContainer>
        </UpdatesContainer>

        <FooterActions>
          {modifiedStudies.size > 0 && (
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
          )}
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

export default DataPermissionPage