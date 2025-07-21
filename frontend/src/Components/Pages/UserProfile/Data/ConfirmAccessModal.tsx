import { Dialog, DialogTitle, DialogContent, DialogActions, Box, IconButton, Accordion, AccordionSummary, AccordionDetails, styled, } from '@mui/material'
import { X, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import CustomButton from '../../../Common/Button'
import CustomTypography from '../../../Common/Typography'
import { corePalette } from '../../../../Themes/colours'

const StyledDialog = styled(Dialog)({
  '& .MuiDialog-paper': {
    borderRadius: '16px',
    maxWidth: '800px',
    width: '100%',
    margin: '32px',
  },
})

const StyledDialogTitle = styled(DialogTitle)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '32px 32px 16px 32px',
  fontSize: '28px',
  fontWeight: 500,
  color: corePalette.offBlack100,
})

const StyledDialogContent = styled(DialogContent)({
  padding: '0 32px 16px 32px',
})

const StyledDialogActions = styled(DialogActions)({
  padding: '16px 32px 32px 32px',
  gap: '16px',
  justifyContent: 'flex-end',
})

const StudyAccordion = styled(Accordion)({
  backgroundColor: corePalette.grey10,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '8px',
  marginBottom: '8px',
  boxShadow: 'none',
  '&:before': {
    display: 'none',
  },
  '&.Mui-expanded': {
    margin: '0 0 8px 0',
  },
})

const StudyAccordionSummary = styled(AccordionSummary)({
  padding: '16px 24px',
  minHeight: '64px',
  '& .MuiAccordionSummary-content': {
    alignItems: 'center',
    margin: 0,
    '&.Mui-expanded': {
      margin: 0,
    },
  },
  '& .MuiAccordionSummary-expandIconWrapper': {
    color: corePalette.grey100,
    '&.Mui-expanded': {
      transform: 'rotate(0deg)',
    },
  },
})

const StudyIcon = styled(Box)({
  width: 32,
  height: 32,
  borderRadius: 8,
  backgroundColor: '#FFFFFF',
  border: '1px solid #E0E6ED',
  boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '16px',
})

const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  gap: '16px',
})

const SampleChangeText = styled(CustomTypography)({
  color: corePalette.grey100,
  fontSize: '16px',
})

const NetChangeText = styled(CustomTypography)<{ isPositive?: boolean }>(({ isPositive }) => ({
  color: isPositive ? corePalette.green150 : corePalette.red200,
  fontSize: '16px',
  fontWeight: 500,
  marginLeft: 'auto',
}))

const SampleSection = styled(Box)<{ isAdded?: boolean }>(({ isAdded }) => ({
  backgroundColor: isAdded ? corePalette.green10 : corePalette.red10,
  border: `1px solid ${isAdded ? corePalette.green30 : corePalette.red30}`,
  borderRadius: '8px',
  padding: '16px',
  marginBottom: '16px',
}))

const SampleSectionHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '16px',
})

const SampleCountPill = styled(Box)<{ isAdded?: boolean }>(({ isAdded }) => ({
  backgroundColor: isAdded ? corePalette.green150 : corePalette.red200,
  color: corePalette.white,
  borderRadius: '12px',
  padding: '2px 8px',
  fontSize: '12px',
  fontWeight: 700,
  minWidth: '24px',
  textAlign: 'center',
}))

const SampleGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '8px',
  backgroundColor: 'transparent',
  maxHeight: '200px',
  overflowY: 'auto',
})

const SampleCell = styled(Box)({
  backgroundColor: corePalette.white,
  padding: '12px 16px',
  fontSize: '14px',
  color: corePalette.offBlack100,
})

const TwoColumnContainer = styled(Box)({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '16px',
})

// Types for study changes
interface StudyChange {
  id: string
  name: string
  icon: string
  oldCount: number
  newCount: number
  addedSamples: string[]
  removedSamples: string[]
}

// Types for modal data
interface ConfirmAccessModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  studyChanges: StudyChange[]
}

export default function ConfirmAccessModal({
  open,
  onClose,
  onConfirm,
  studyChanges,
}: ConfirmAccessModalProps): JSX.Element {
  const [expandedStudy, setExpandedStudy] = useState<string | null>(null)

  // Handler to toggle study expansion
  const handleStudyToggle = (studyId: string) => {
    setExpandedStudy(expandedStudy === studyId ? null : studyId)
  }

  // Function to calculate net change in sample count
  const getNetChange = (oldCount: number, newCount: number) => {
    const diff = newCount - oldCount
    return {
      value: diff,
      text: diff > 0 ? `+${diff} Samples` : `${diff} Samples`,
      isPositive: diff > 0,
    }
  }

  const renderSampleSection = (title: string, count: number, samples: string[], isAdded: boolean) => {
    if (count === 0) return null

    // Render the sample section with title, count, and samples
    return (
      <SampleSection isAdded={isAdded}>
        <SampleSectionHeader>
          <CustomTypography
            variant='bodyRegular'
            fontWeight='medium'
            sx={{ color: isAdded ? corePalette.green200 : corePalette.red300 }}
          >
            {title}
          </CustomTypography>
          <SampleCountPill isAdded={isAdded}>{count}</SampleCountPill>
        </SampleSectionHeader>
        <SampleGrid>
          {samples.map((sample, index) => (
            <SampleCell key={index}>
              <span style={{ color: corePalette.offBlack100 }}>010-1089 </span>
              <span style={{ color: corePalette.grey100 }}>S1XXXX</span>
            </SampleCell>
          ))}
        </SampleGrid>
      </SampleSection>
    )
  }
  // Render the modal with study changes
  return (
    <StyledDialog open={open} onClose={onClose} maxWidth={false}>
      <StyledDialogTitle>
        Confirm access updates
        <IconButton onClick={onClose} size='small'>
          <X size={24} color={corePalette.grey100} />
        </IconButton>
      </StyledDialogTitle>

      <StyledDialogContent>
        <CustomTypography variant='bodyRegular' sx={{ color: corePalette.grey100, marginBottom: '24px' }}>
          The following updates were made:
        </CustomTypography>

        {studyChanges.map((study) => {
          const netChange = getNetChange(study.oldCount, study.newCount)
          const isExpanded = expandedStudy === study.id
          const hasAddedSamples = study.addedSamples.length > 0
          const hasRemovedSamples = study.removedSamples.length > 0
          const canExpand = study.id === 'zero2' // Only ZERO2 is expandable

          return (
            <StudyAccordion
              key={study.id}
              expanded={isExpanded}
              onChange={canExpand ? () => handleStudyToggle(study.id) : undefined}
              disableGutters
            >
              <StudyAccordionSummary
                expandIcon={canExpand ? <ChevronDown size={20} /> : null}
                sx={{ cursor: canExpand ? 'pointer' : 'default' }}
              >
                <StudyIcon>
                  <Box component='img' src={study.icon} alt='' sx={{ width: 20, height: 20 }} />
                </StudyIcon>
                <StudyInfo>
                  <CustomTypography variant='bodyRegular' fontWeight='medium'>
                    {study.name}
                  </CustomTypography>
                  <SampleChangeText>
                    {study.oldCount} → {study.newCount} Samples
                  </SampleChangeText>
                  <NetChangeText isPositive={netChange.isPositive}>{netChange.text}</NetChangeText>
                </StudyInfo>
              </StudyAccordionSummary>

              {canExpand && (
                <AccordionDetails sx={{ padding: '0 24px 24px 24px' }}>
                  {hasAddedSamples && hasRemovedSamples ? (
                    <TwoColumnContainer>
                      {renderSampleSection('Sample added', study.addedSamples.length, study.addedSamples, true)}
                      {renderSampleSection('Sample removed', study.removedSamples.length, study.removedSamples, false)}
                    </TwoColumnContainer>
                  ) : (
                    <>
                      {renderSampleSection('Sample added', study.addedSamples.length, study.addedSamples, true)}
                      {renderSampleSection('Sample removed', study.removedSamples.length, study.removedSamples, false)}
                    </>
                  )}
                </AccordionDetails>
              )}
            </StudyAccordion>
          )
        })}
      </StyledDialogContent>

      <StyledDialogActions>
        <CustomButton variant='subtle' size='small' label='Cancel' onClick={onClose} />
        <CustomButton variant='bold' size='small' label='Confirm' onClick={onConfirm} />
      </StyledDialogActions>
    </StyledDialog>
  )
}
