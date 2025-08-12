import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  styled,
} from '@mui/material';
import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import CustomButton from '../../../Common/Button';
import CustomTypography from '../../../Common/Typography';
import { corePalette, significanceColours } from '../../../../Themes/colours';
import { ScrollableSection } from '../../../Common/ScrollableSection';

// Styled dialog container
const StyledDialog = styled(Dialog)({
  '& .MuiDialog-paper': {
    borderRadius: '16px',
    maxWidth: '800px',
    width: '100%',
    margin: '32px',
  },
});

// Dialog title layout
const StyledDialogTitle = styled(DialogTitle)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '32px 32px 16px 32px',
  fontSize: '28px',
  fontWeight: 500,
  color: corePalette.offBlack100,
});

// Main content area
const StyledDialogContent = styled(DialogContent)({
  padding: '12px',
});

// Action buttons container
const StyledDialogActions = styled(DialogActions)({
  padding: '12px',
  gap: '16px',
  justifyContent: 'flex-end',
});

// Individual study accordion with custom styling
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
});

// Study accordion header
const StudyAccordionSummary = styled(AccordionSummary)({
  padding: '12px',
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
});

// Study icon container
const StudyIcon = styled(Box)({
  width: 32,
  height: 32,
  borderRadius: 8,
  backgroundColor: corePalette.white,
  border: '1px solid #E0E6ED',
  boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '16px',
});

// Study information layout
const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  gap: '16px',
});

// Sample change count text styling
const SampleChangeText = styled(CustomTypography)({
  color: corePalette.grey100,
  fontSize: '16px',
});

// Net change indictator text styling
const NetChangeText = styled(CustomTypography)<{ isPositive?: boolean }>(({ isPositive }) => ({
  color: isPositive ? corePalette.green150 : corePalette.red200,
  fontSize: '14px',
  fontWeight: 500,
  marginLeft: 'auto',
}));

// Container for net change when both added and removed samples exist
const NetChangeContainer = styled(Box)({
  marginLeft: 'auto',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
});

// Green text for added samples count
const AddedText = styled(CustomTypography)({
  color: corePalette.green150,
  fontSize: '14px',
  fontWeight: 500,
});

// Red text for removed samples count
const RemovedText = styled(CustomTypography)({
  color: corePalette.red200,
  fontSize: '14px',
  fontWeight: 500,
});

// Sample section container
const SampleSection = styled(Box)<{ columnPosition?: 'left' | 'right' }>(({ columnPosition }) => ({
  margin: '0px',
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  overflow: 'hidden',
  borderRadius: 0,
  ...(columnPosition === 'left' && {
    borderTopLeftRadius: '8px',
    borderBottomLeftRadius: '8px',
  }),
  ...(columnPosition === 'right' && {
    borderTopRightRadius: '8px',
    borderBottomRightRadius: '8px',
  }),
}));

// Header for sample sections
const SampleSectionHeader = styled(Box)<{ isAdded?: boolean }>(({ isAdded }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  backgroundColor: isAdded ? significanceColours.green0 : corePalette.red10,
  borderRadius: 0,
  padding: '12px',
  margin: 0,
  minHeight: '40px',
}));

// Sample count pill for added/removed samples
const SampleCountPill = styled(Box)<{ isAdded?: boolean }>(({ isAdded }) => ({
  backgroundColor: isAdded ? corePalette.green10 : corePalette.red10,
  border: `1px solid ${isAdded ? corePalette.green150 : corePalette.red30}`,
  color: corePalette.offBlack100,
  borderRadius: '100px',
  padding: '2px 8px',
  fontSize: '12px',
  fontWeight: 700,
  minWidth: '24px',
  textAlign: 'center',
}));

// Grid layout for sample cells
const SampleGrid = styled(Box)<{ columns?: number }>(({ columns }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${columns || 5}, 1fr)`,
  backgroundColor: 'transparent',
  maxHeight: '240px',
  minHeight: '240px',
  overflowY: 'auto',
}));

// Sample cell styling
const SampleCell = styled(Box)({
  backgroundColor: corePalette.white,
  fontSize: '12px',
  color: corePalette.offBlack100,
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '4px',
  border: `1px solid ${corePalette.grey30}`,
  boxSizing: 'border-box',
  height: '40px',
});

// Custom typography component for consistent styling
const TwoColumnContainer = styled(Box)({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '0px',
  margin: '12px',
  padding: '0px',
});

// Types for study changes
interface StudyChange {
  id: string;
  name: string;
  icon: string;
  oldCount: number;
  newCount: number;
  addedSamples: { patient_id: string; id: string }[];
  removedSamples: { patient_id: string; id: string }[];
}

// Types for modal data
interface ConfirmAccessModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  studyChanges: StudyChange[];
}

export default function ConfirmAccessModal({
  open,
  onClose,
  onConfirm,
  studyChanges,
}: ConfirmAccessModalProps): JSX.Element {
  const [expandedStudy, setExpandedStudy] = useState<string | null>(null);

  // Makes sure modal returns to closed state when modal closes
  useEffect(() => {
    if (!open) {
      setExpandedStudy(null);
    }
  }, [open]);

  // Handler to toggle study expansion
  const handleStudyToggle = (studyId: string) => {
    setExpandedStudy(expandedStudy === studyId ? null : studyId);
  };

  // Function to calculate net change in sample count
  const getNetChange = (
    oldCount: number,
    newCount: number,
    addedCount: number,
    removedCount: number,
  ) => {
    const diff = newCount - oldCount;

    // If equal things are added and removed
    if (addedCount > 0 && removedCount > 0) {
      return {
        value: diff,
        isPositive: true,
        hasAddedAndRemoved: true,
        addedText: `+${addedCount} Samples`,
        removedText: `-${removedCount} Samples`,
      };
    }

    // If only added or removed
    return {
      value: diff,
      text: diff > 0 ? `+${diff} Samples` : `${diff} Samples`,
      isPositive: diff > 0,
      hasAddedAndRemoved: false,
    };
  };

  // Render the sample section with added/removed samples
  const renderSampleSection = (
    title: string,
    count: number,
    samples: { patient_id: string; id: string }[],
    isAdded: boolean,
    columnPosition?: 'left' | 'right',
  ) => {
    if (count === 0) return null;

    const maxRows = 6;
    const columns = Math.ceil(samples.length / maxRows) || 1;
    const totalCells = maxRows * columns;
    const sampleCells = samples.map((sample, index) => {
      return (
        <SampleCell key={index}>
          <CustomTypography
            truncate
            tooltipText={sample.patient_id + ' ' + sample.id}
            fontSize="12px"
          >
            <span
              style={{
                color: corePalette.offBlack100,
                display: 'inline',
                marginLeft: 12,
                marginRight: 8,
              }}
            >
              {sample.patient_id}
            </span>
            <span style={{ color: corePalette.grey100, display: 'inline' }}>{sample.id}</span>
          </CustomTypography>
        </SampleCell>
      );
    });

    // Fill empty cells to maintain grid layout
    const emptyCells = Array.from({ length: totalCells - sampleCells.length }).map((_, index) => (
      <SampleCell key={`emptycell-${index}`} />
    ));

    return (
      <SampleSection columnPosition={columnPosition}>
        <SampleSectionHeader isAdded={isAdded}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            {title}
          </CustomTypography>
          <SampleCountPill isAdded={isAdded}>{count}</SampleCountPill>
        </SampleSectionHeader>
        <SampleGrid columns={columns}>
          {sampleCells}
          {emptyCells}
        </SampleGrid>
      </SampleSection>
    );
  };

  // Main modal render with study changes display
  return (
    <StyledDialog open={open} onClose={onClose} maxWidth={false}>
      <StyledDialogTitle>
        Confirm access updates
        <IconButton onClick={onClose} size="small">
          <X size={24} color={corePalette.grey100} />
        </IconButton>
      </StyledDialogTitle>

      <StyledDialogContent>
        <CustomTypography
          variant="bodyRegular"
          sx={{ color: corePalette.grey100, marginBottom: '24px' }}
        >
          The following updates were made:
        </CustomTypography>
        <ScrollableSection style={{ maxHeight: 400, width: '100%' }}>
          {studyChanges.map((study) => {
            const netChange = getNetChange(
              study.oldCount,
              study.newCount,
              study.addedSamples.length,
              study.removedSamples.length,
            );
            const isExpanded = expandedStudy === study.id;
            const hasAddedSamples = study.addedSamples.length > 0;
            const hasRemovedSamples = study.removedSamples.length > 0;
            // const canExpand = study.id === 'zero2' // Only ZERO2 is expandable

            return (
              <StudyAccordion
                key={study.id}
                expanded={isExpanded}
                onChange={() => handleStudyToggle(study.id)}
                disableGutters
              >
                <StudyAccordionSummary sx={{ cursor: 'pointer' }}>
                  <StudyIcon>
                    <Box component="img" src={study.icon} alt="" sx={{ width: 20, height: 20 }} />
                  </StudyIcon>
                  <StudyInfo>
                    <CustomTypography variant="bodyRegular" fontWeight="medium">
                      {study.name}
                    </CustomTypography>
                    <SampleChangeText>
                      {study.oldCount} → {study.newCount} Samples
                    </SampleChangeText>
                    {/* Display net change with formatting */}
                    {netChange.hasAddedAndRemoved ? (
                      <NetChangeContainer>
                        <AddedText>{netChange.addedText}</AddedText>
                        <RemovedText>{netChange.removedText}</RemovedText>
                      </NetChangeContainer>
                    ) : (
                      <NetChangeText isPositive={netChange.isPositive}>
                        {netChange.text}
                      </NetChangeText>
                    )}
                  </StudyInfo>
                </StudyAccordionSummary>

                {/* Display added/removed samples */}
                <AccordionDetails sx={{ padding: '0px 0px 0px 0px' }}>
                  {hasAddedSamples && hasRemovedSamples ? (
                    <TwoColumnContainer>
                      <Box width="100%">
                        {renderSampleSection(
                          'Sample added',
                          study.addedSamples.length,
                          study.addedSamples,
                          true,
                          'left',
                        )}
                      </Box>
                      <Box width="100%">
                        {renderSampleSection(
                          'Sample removed',
                          study.removedSamples.length,
                          study.removedSamples,
                          false,
                          'right',
                        )}
                      </Box>
                    </TwoColumnContainer>
                  ) : (
                    <>
                      {renderSampleSection(
                        'Sample added',
                        study.addedSamples.length,
                        study.addedSamples,
                        true,
                      )}
                      {renderSampleSection(
                        'Sample removed',
                        study.removedSamples.length,
                        study.removedSamples,
                        false,
                      )}
                    </>
                  )}
                </AccordionDetails>
              </StudyAccordion>
            );
          })}
        </ScrollableSection>
      </StyledDialogContent>

      {/* Confirm/Cancel buttons */}
      <StyledDialogActions>
        <CustomButton variant="subtle" size="small" label="Cancel" onClick={onClose} />
        <CustomButton variant="bold" size="small" label="Confirm" onClick={onConfirm} />
      </StyledDialogActions>
    </StyledDialog>
  );
}
