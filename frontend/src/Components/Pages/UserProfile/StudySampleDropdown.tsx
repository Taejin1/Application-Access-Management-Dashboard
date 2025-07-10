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
  marginBottom: '0',
})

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
  samples: string[]
  onAccessChange?: (studyName: string, hasChanges: boolean, changeData?: StudyChangeData) => void
  pendingToggle?: boolean
  clearPendingToggle?: () => void
}

const StudySampleDropdown = ({
  studyName,
  accessLevel,
  sampleCount,
  totalSamples,
  iconSrc,
  samples: samplesProp,
  onAccessChange,
  pendingToggle,
  clearPendingToggle,
}: StudySampleDropdownProps): JSX.Element => {
  const [sampleListExpanded, setSampleListExpanded] = useState(true)
  const [searchValue, setSearchValue] = useState('')

  const [initialSamples] = useState(() =>
    samplesProp.map((id) => ({
      id: id,
      selected: true,
    }))
  );

  const [samples, setSamples] = useState(initialSamples);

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

  useEffect(() => {
    if (typeof pendingToggle === 'boolean') {
      setSamples((prev) =>
        prev.map((sample) => ({
          ...sample,
          selected: pendingToggle,
        }))
      )
      clearPendingToggle?.()
    }
  }, [pendingToggle, clearPendingToggle])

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

  // Toggle the sample list section expansion
  const handleToggleSampleList = () => {
    setSampleListExpanded(!sampleListExpanded)
  }

  const filteredSamples = samples.filter((sample) => sample.id.toLowerCase().includes(searchValue.toLowerCase()))

  return (
    <DropdownContainer>
      <ExpandedContent>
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
      </ExpandedContent>
    </DropdownContainer>
  )
}

export default StudySampleDropdown
