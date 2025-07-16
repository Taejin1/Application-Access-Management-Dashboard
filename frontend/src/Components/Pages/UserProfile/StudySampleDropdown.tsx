import { Box, Checkbox, FormControlLabel, styled, Accordion, AccordionSummary, AccordionDetails } from '@mui/material'
import { ChevronDown, Minus } from 'lucide-react'
import { useState, useEffect } from 'react'
import CustomTypography from '../../Common/Typography'
import { corePalette } from '../../../Themes/colours'
import type { JSX } from 'react/jsx-runtime'

const DropdownContainer = styled(Box)({
  borderTop: `1px solid ${corePalette.grey50}`,
})

const ExpandedContent = styled(Box)({
  padding: '24px',
  borderLeft: `1px solid ${corePalette.grey50}`,
  borderRight: `1px solid ${corePalette.grey50}`,
  borderBottom: `1px solid ${corePalette.grey50}`,
  borderBottomLeftRadius: '8px',
  borderBottomRightRadius: '8px',
})

const SampleSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
})

const StyledAccordion = styled(Accordion)({
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '4px',
  boxShadow: 'none',
  '&:before': {
    display: 'none',
  },
  '&.Mui-expanded': {
    margin: 0,
  },
})

const StyledAccordionSummary = styled(AccordionSummary)({
  backgroundColor: corePalette.grey10,
  borderRadius: '4px 4px 0 0',
  minHeight: '48px',
  borderBottom: `1px solid ${corePalette.grey50}`,
  '& .MuiAccordionSummary-content': {
    alignItems: 'center',
    margin: 0,
    justifyContent: 'space-between',
    '&.Mui-expanded': {
      margin: 0,
    },
  },
  '& .MuiAccordionSummary-expandIconWrapper': {
    color: corePalette.grey100,
    order: 2,
  },
})

const SampleListHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  order: 1,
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
  studyId: string
  studyName: string
  accessLevel: string
  sampleCount: string
  totalSamples: string
  iconSrc: string
  samples: string[]
  onAccessChange?: (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => void
  pendingToggle?: boolean
  clearPendingToggle?: () => void
}

const StudySampleDropdown = ({
  studyId,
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

  const [initialSamples] = useState(() =>
    samplesProp.map((id) => ({
      id: id,
      selected: true,
    })),
  )

  const [samples, setSamples] = useState(initialSamples)

  const selectedCount = samples.filter((sample) => sample.selected).length
  const initialSelectedCount = initialSamples.filter((sample) => sample.selected).length

  const hasChanges = samples.some((sample, index) => sample.selected !== initialSamples[index].selected)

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
        })),
      )
      clearPendingToggle?.()
    }
  }, [pendingToggle, clearPendingToggle])

  useEffect(() => {
    if (hasChanges) {
      const changeData = getChangeData()
      onAccessChange?.(studyId, true, changeData)
    } else {
      onAccessChange?.(studyId, false)
    }
  }, [samples, hasChanges, studyId, onAccessChange])

  const handleSampleToggle = (sampleId: string, index: number) => {
    setSamples((prev) => prev.map((sample, i) => (i === index ? { ...sample, selected: !sample.selected } : sample)))
  }

  const handleToggleSampleList = () => {
    setSampleListExpanded(!sampleListExpanded)
  }

  return (
    <DropdownContainer>
      <ExpandedContent>
        <SampleSectionHeader>
          <CustomTypography variant='bodySmall' color={corePalette.grey100}>
            To provide access to specific sample select from the list below.
          </CustomTypography>
          <CustomTypography variant='bodySmall' fontWeight='medium' sx={{ color: corePalette.green150 }}>
            {selectedCount}/{totalSamples} Samples selected
          </CustomTypography>
        </SampleSectionHeader>

        <StyledAccordion expanded={sampleListExpanded} onChange={handleToggleSampleList}>
          <StyledAccordionSummary expandIcon={<ChevronDown size={20} />}>
            <SampleListHeader>
              <MinusIconContainer>
                <Minus size={12} color={corePalette.white} />
              </MinusIconContainer>
              <CustomTypography variant='bodyRegular' fontWeight='medium'>
                Sample list
              </CustomTypography>
            </SampleListHeader>
          </StyledAccordionSummary>

          <AccordionDetails sx={{ padding: 0 }}>
            <SampleGrid>
              {samples.map((sample, index) => (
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
          </AccordionDetails>
        </StyledAccordion>
      </ExpandedContent>
    </DropdownContainer>
  )
}

export default StudySampleDropdown