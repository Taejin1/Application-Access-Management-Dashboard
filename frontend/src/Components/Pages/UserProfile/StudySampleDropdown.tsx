import { Box, Checkbox, Collapse, FormControlLabel, IconButton, InputAdornment, OutlinedInput, styled, } from '@mui/material'
import { ChevronDown, ChevronUp, Search, RotateCcw, Minus } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomButton from '../../Common/Button'
import CustomTypography from '../../Common/Typography'
import { corePalette } from '../../../Themes/colours'

const DropdownContainer = styled(Box)({
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: 8,
  marginBottom: '16px',
})

const StudyHeader = styled(Box)<{ expanded?: boolean }>(({ expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '20px 24px',
  cursor: 'pointer',
  borderBottom: expanded ? `1px solid ${corePalette.grey30}` : 'none',
}))

const ExpandedContent = styled(Box)({
  padding: '24px',
})

const SearchContainer = styled(Box)({
  marginBottom: '24px',
})

const SearchInput = styled(OutlinedInput)({
  width: '100%',
  height: '40px',
  backgroundColor: corePalette.white,
  '& .MuiOutlinedInput-input': {
    padding: '8px 12px',
    fontSize: '14px',
    '&::placeholder': {
      color: corePalette.grey100,
    },
  },
  '& .MuiInputAdornment-root': { alignSelf: 'center' },
  '& .MuiOutlinedInput-notchedOutline': {
    border: `1px solid ${corePalette.grey50}`,
  },
})

const SampleSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
})

const SampleListHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '16px',
  padding: '12px 16px',
  backgroundColor: corePalette.grey10,
  borderRadius: '4px',
  cursor: 'pointer',
  border: `1px solid ${corePalette.grey50}`,
})

const MinusIconContainer = styled(Box)({
  width: '20px',
  height: '20px',
  backgroundColor: corePalette.grey200,
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

const SampleGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '4px',
  backgroundColor: corePalette.white,
})

const SampleCell = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '12px 16px',
  borderRight: `1px solid ${corePalette.grey50}`,
  borderBottom: `1px solid ${corePalette.grey50}`,
  backgroundColor: corePalette.white,
  '&:nth-of-type(5n)': {
    borderRight: 'none',
  },
  '&:nth-last-of-type(-n+5)': {
    borderBottom: 'none',
  },
})

const SampleItem = styled(FormControlLabel)({
  margin: 0,
  width: '100%',
  '& .MuiFormControlLabel-label': {
    fontSize: '14px',
    flex: 1,
  },
})

const HeaderActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginLeft: 'auto',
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

const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  flex: 1,
})

const PartialAccessContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  padding: '4px 8px',
  gap: '8px',
})

interface StudyChangeData {
  oldCount: number
  newCount: number
  addedSamples: string[]
  removedSamples: string[]
}

interface StudySampleDropdownProps {
  studyName: string
  accessLevel: string
  sampleCount: string
  totalSamples: string
  iconSrc: string
  onAccessChange?: (studyName: string, hasChanges: boolean, changeData?: StudyChangeData) => void
}

// Mock Sample Data - starting with 18 selected out of 40
const initialMockSamples = Array.from({ length: 40 }, (_, i) => {
  return {
    id: `S1XXXX`,
    selected: i < 18, 
  }
})

const StudySampleDropdown = ({
  studyName,
  accessLevel,
  sampleCount,
  totalSamples,
  iconSrc,
  onAccessChange,
}: StudySampleDropdownProps): JSX.Element => {
  const [expanded, setExpanded] = useState(true)
  const [sampleListExpanded, setSampleListExpanded] = useState(true)
  const [searchValue, setSearchValue] = useState('')
  const [samples, setSamples] = useState(initialMockSamples)
  const [initialSamples] = useState(initialMockSamples) 

  const selectedCount = samples.filter((sample) => sample.selected).length
  const initialSelectedCount = initialSamples.filter((sample) => sample.selected).length

  // Check if there are changes from the initial state
  const hasChanges = samples.some((sample, index) => sample.selected !== initialSamples[index].selected)

  // Calculate actual changes
  const getChangeData = (): StudyChangeData => {
    const addedSamples: string[] = []
    const removedSamples: string[] = []

    samples.forEach((sample, index) => {
      const wasSelected = initialSamples[index].selected
      const isSelected = sample.selected

      if (!wasSelected && isSelected) {
        addedSamples.push(sample.id)
      } else if (wasSelected && !isSelected) {
        removedSamples.push(sample.id)
      }
    })

    return {
      oldCount: initialSelectedCount,
      newCount: selectedCount,
      addedSamples,
      removedSamples,
    }
  }

  // Updates the parent component when changes occur
  useEffect(() => {
    if (hasChanges) {
      const changeData = getChangeData()
      onAccessChange?.(studyName, true, changeData)
    } else {
      onAccessChange?.(studyName, false)
    }
  }, [samples, hasChanges, studyName, onAccessChange])

  // Handler for toggling sample selection
  const handleSampleToggle = (sampleId: string, index: number) => {
    setSamples((prev) => prev.map((sample, i) => (i === index ? { ...sample, selected: !sample.selected } : sample)))
  }

  // Resets all samples to their initial state
  const handleReset = () => {
    setSamples([...initialSamples])
  }

  // Select all samples (should give full access)
  const handleGiveFullAccess = () => {
    setSamples((prev) => prev.map((sample) => ({ ...sample, selected: true })))
  }

  // Deselects all samples (should revoke access)
  const handleRevokeAccess = () => {
    setSamples((prev) => prev.map((sample) => ({ ...sample, selected: false })))
  }

  // Toggle the main dropdown expansion
  const handleToggleExpanded = () => {
    setExpanded(!expanded)
  }

  // Toggle the sample list section expansion
  const handleToggleSampleList = () => {
    setSampleListExpanded(!sampleListExpanded)
  }

  const filteredSamples = samples.filter((sample) => sample.id.toLowerCase().includes(searchValue.toLowerCase()))

  return (
    <DropdownContainer>
      <StudyHeader expanded={expanded} onClick={handleToggleExpanded}>
        <StudyIcon>
          <IconContainer>
            <Box component='img' src={iconSrc} alt='Study icon' sx={{ width: 20, height: 20 }} />
          </IconContainer>
        </StudyIcon>

        <StudyInfo>
          <CustomTypography variant='bodyRegular' fontWeight='medium' sx={{ color: corePalette.offBlack100 }}>
            {studyName}
          </CustomTypography>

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
              {selectedCount}/{totalSamples} Samples selected
            </CustomTypography>
          </PartialAccessContainer>
        </StudyInfo>

        <HeaderActions>
          <CustomButton
            variant='subtle'
            size='small'
            label='Reset'
            startIcon={<RotateCcw size={16} />}
            onClick={(e) => {
              e.stopPropagation()
              handleReset()
            }}
            sx={{
              color: corePalette.grey200,
              backgroundColor: corePalette.grey30,
              '&:hover': {
                backgroundColor: corePalette.grey50,
              },
            }}
          />
          <CustomButton
            variant='outline'
            size='small'
            label='Give full access'
            onClick={(e) => {
              e.stopPropagation()
              handleGiveFullAccess()
            }}
            sx={{
              color: corePalette.green150,
              borderColor: corePalette.green150,
              backgroundColor: 'transparent',
              '&:hover': {
                backgroundColor: corePalette.green10,
                borderColor: corePalette.green200,
                color: corePalette.green200,
              },
            }}
          />
          <CustomButton
            variant='outline'
            size='small'
            label='Revoke access'
            onClick={(e) => {
              e.stopPropagation()
              handleRevokeAccess()
            }}
            sx={{
              color: corePalette.red200,
              borderColor: corePalette.red200,
              backgroundColor: 'transparent',
              '&:hover': {
                backgroundColor: corePalette.red10,
                borderColor: corePalette.red300,
                color: corePalette.red300,
              },
            }}
          />
          <IconButton size='small' onClick={handleToggleExpanded}>
            {expanded ? (
              <ChevronUp size={16} color={corePalette.grey100} />
            ) : (
              <ChevronDown size={16} color={corePalette.grey100} />
            )}
          </IconButton>
        </HeaderActions>
      </StudyHeader>

      <Collapse in={expanded}>
        <ExpandedContent>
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

          <SampleSectionHeader>
            <CustomTypography variant='bodySmall' color={corePalette.grey100}>
              To provide access to specific sample select from the list below.
            </CustomTypography>
            <CustomTypography variant='bodySmall' fontWeight='medium' sx={{ color: corePalette.green150 }}>
              {selectedCount}/{totalSamples} Samples selected
            </CustomTypography>
          </SampleSectionHeader>

          <Box>
            <SampleListHeader onClick={handleToggleSampleList}>
              <Box display='flex' alignItems='center' gap='8px'>
                <MinusIconContainer>
                  <Minus size={12} color={corePalette.white} />
                </MinusIconContainer>
                <CustomTypography variant='bodyRegular' fontWeight='medium'>
                  Sample list
                </CustomTypography>
              </Box>
              <IconButton size='small' onClick={handleToggleSampleList}>
                {sampleListExpanded ? (
                  <ChevronUp size={16} color={corePalette.grey100} />
                ) : (
                  <ChevronDown size={16} color={corePalette.grey100} />
                )}
              </IconButton>
            </SampleListHeader>

            <Collapse in={sampleListExpanded}>
              <SampleGrid>
                {filteredSamples.map((sample, index) => (
                  <SampleCell key={`${sample.id}-${index}`}>
                    <SampleItem
                      control={
                        <Checkbox
                          checked={sample.selected}
                          onChange={() => handleSampleToggle(sample.id, index)}
                          sx={{
                            padding: 0,
                            '&.Mui-checked': {
                              color: corePalette.green150,
                            },
                          }}
                        />
                      }
                      label={
                        <Box>
                          <span style={{ color: corePalette.offBlack100 }}>010-1089 </span>
                          <span style={{ color: corePalette.grey100 }}>{sample.id}</span>
                        </Box>
                      }
                    />
                  </SampleCell>
                ))}
              </SampleGrid>
            </Collapse>
          </Box>
        </ExpandedContent>
      </Collapse>
    </DropdownContainer>
  )
}

export default StudySampleDropdown
