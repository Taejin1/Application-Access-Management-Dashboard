import type React from 'react';
import {
  Box,
  Checkbox,
  FormControlLabel,
  styled,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import CustomTypography from '../../../Common/Typography';
import { corePalette } from '../../../../Themes/colours';
import type { JSX } from 'react/jsx-runtime';

const DropdownContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px ',
  //padding: '16px',
  //alignItems: 'flex-end',
});

const SampleSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  //marginBottom: '16px',
});

const StyledAccordion = styled(Accordion)({
  //display: 'flex',
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2',
  background: corePalette.white,
  backdropFilter: 'blur(50px)',

  //?
  boxShadow: 'none',
  '&:before': {
    display: 'none',
  },
  '&.Mui-expanded': {
    margin: 0,
  },
});

const StyledAccordionSummary = styled(AccordionSummary)({
  display: 'flex',
  padding: '12px 16px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  //borderBottom: '1px solid #CED8E2',

  '& .MuiAccordionSummary-expandIconWrapper': {
    order: 0,
    marginLeft: 'auto',
    marginRight: 0,
  },

  //?
  '& .MuiAccordionSummary-content': {
    alignItems: 'center',
    margin: 0,
    justifyContent: 'space-between',
    '&.Mui-expanded': {
      margin: 0,
    },
  },
});

const StyledAccordionDetails = styled(AccordionDetails)({
  display: 'grid',
  alignSelf: 'stretch',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  background: '#FAFBFC', //todo
  //gridTemplateRows: 'repeat(9, minmax(0, 1fr))',

  //borderBottom: '1px solid #CED8E2',
  borderRadius: '0px 0px 8px 8px',
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: 0,

  alignItems: 'flex-start',
  alignContent: 'flex-start',
  flexWrap: 'wrap',
});

/*const StyledAccordion = styled(Accordion)({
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
});

const StyledAccordionSummary = styled(AccordionSummary)({
  backgroundColor: corePalette.white,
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
});*/

const SampleListHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  order: 1,
});

const IndeterminateCheckbox = styled(Checkbox)({
  padding: 0,
  '&.MuiCheckbox-indeterminate': {
    color: corePalette.grey100,
  },
  '& .MuiSvgIcon-root': {
    fontSize: '20px',
  },
});

/*const SampleGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  backgroundColor: corePalette.grey10,
});*/

const SampleCell = styled(Box)({
  /*display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '12px 16px',
  borderRight: `1px solid ${corePalette.grey50}`,
  borderBottom: `1px solid ${corePalette.grey50}`,
  backgroundColor: corePalette.grey10,
  '&:nth-child(5n)': {
    borderRight: 'none',
  },*/

  display: 'flex',
  padding: '16px',
  alignItems: 'center',
  gap: '8px',
  flex: '1 0 0',
  alignSelf: 'stretch',
  //gridRow: '1 / span 1',
  //gridColumn: '1 / span 1',
  borderRight: '1px solid #CED8E2',
  borderBottom: '1px solid #CED8E2',
});

const SampleItem = styled(FormControlLabel)({
  /*margin: 0,
  width: '100%',
  '& .MuiFormControlLabel-label': {
    fontSize: '14px',
    flex: 1,
  },*/
});

const SampleIdContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

/*const SampleIdPrimary = styled('span')({
  color: corePalette.offBlack100,
  fontWeight: 'normal',
});

const SampleIdSecondary = styled('span')({
  color: corePalette.grey100,
  fontWeight: 'normal',
});*/

interface StudyChangeData {
  oldCount: number;
  newCount: number;
  addedSamples: string[];
  removedSamples: string[];
}

interface Sample {
  id: string;
  selected: boolean;
}

interface StudySampleDropdownProps {
  studyId: string;
  studyName: string;
  accessLevel: string;
  sampleCount: string;
  totalSamples: string;
  iconSrc: string;
  samples: Sample[];
  onAccessChange?: (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => void;
  pendingToggle?: boolean;
  onSampleToggle?: (studyId: string, sampleId: string, selected: boolean) => void;
  clearPendingToggle?: () => void;
  searchValue?: string;
}

// Function to highlight matching text with the correct color
const highlightText = (text: string, searchTerm: string) => {
  if (!searchTerm.trim()) return text;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, index) =>
    regex.test(part) ? (
      <span key={index} style={{ backgroundColor: '#d0fce6', fontWeight: 'bold' }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
};

// Format sample ID with grey second part and highlighting
const formatSampleId = (sampleId: string, searchValue?: string) => {
  // Split by space or underscore, whichever comes first
  const spaceIndex = sampleId.indexOf(' ');
  const underscoreIndex = sampleId.indexOf('_');

  let splitIndex = -1;
  if (spaceIndex !== -1 && underscoreIndex !== -1) {
    splitIndex = Math.min(spaceIndex, underscoreIndex);
  } else if (spaceIndex !== -1) {
    splitIndex = spaceIndex;
  } else if (underscoreIndex !== -1) {
    splitIndex = underscoreIndex;
  }

  if (splitIndex !== -1) {
    const primary = sampleId.substring(0, splitIndex);
    const secondary = sampleId.substring(splitIndex);
    return (
      <SampleIdContainer>
        <CustomTypography variant="bodySmall" fontWeight="medium" letterSpacing="0.14px" truncate>
          {highlightText(primary, searchValue || '')}
        </CustomTypography>

        <CustomTypography
          variant="bodySmall"
          fontWeight="medium"
          letterSpacing="0.14px"
          color={corePalette.grey100}
          truncate
        >
          {highlightText(secondary, searchValue || '')}
        </CustomTypography>
      </SampleIdContainer>
    );
  }

  return (
    <CustomTypography variant="bodySmall" fontWeight="medium" letterSpacing="0.14px">
      {highlightText(sampleId, searchValue || '')}
    </CustomTypography>
  );
};

const StudySampleDropdown = ({
  studyId,
  totalSamples,
  samples: samplesProp,
  onAccessChange,
  onSampleToggle,
  pendingToggle,
  clearPendingToggle,
  searchValue = '',
}: StudySampleDropdownProps): JSX.Element => {
  const [sampleListExpanded, setSampleListExpanded] = useState(true);

  const [initialSamples, setInitialSamples] = useState<Sample[]>(() =>
    samplesProp.map((s) => ({ id: s.id, selected: s.selected })),
  );

  const [samples, setSamples] = useState<Sample[]>(initialSamples);

  // Filter samples based on search value
  const filteredSamples = samples.filter((sample) => {
    if (!searchValue.trim()) return true;
    return sample.id.toLowerCase().includes(searchValue.toLowerCase());
  });

  const selectedCount = samples.filter((sample) => sample.selected).length;
  const initialSelectedCount = initialSamples.filter((sample) => sample.selected).length;

  const hasChanges = samples.some(
    (sample, index) => sample.selected !== initialSamples[index].selected,
  );

  // Calculate checkbox state for the indeterminate checkbox based on filtered samples
  const getCheckboxState = () => {
    const filteredSelectedCount = filteredSamples.filter((sample) => sample.selected).length;
    if (filteredSelectedCount === 0) return { checked: false, indeterminate: false };
    if (filteredSelectedCount === filteredSamples.length)
      return { checked: true, indeterminate: false };
    return { checked: false, indeterminate: true };
  };

  const checkboxState = getCheckboxState();

  // Get the change data between initial and current sample selections
  const getChangeData = (): StudyChangeData => {
    const addedSamples: string[] = [];
    const removedSamples: string[] = [];

    samples.forEach((sample, index) => {
      const wasSelected = initialSamples[index].selected;
      const isSelected = sample.selected;

      if (!wasSelected && isSelected) {
        addedSamples.push(sample.id);
      } else if (wasSelected && !isSelected) {
        removedSamples.push(sample.id);
      }
    });

    return {
      oldCount: initialSelectedCount,
      newCount: selectedCount,
      addedSamples,
      removedSamples,
    };
  };

  // Handles pending toggle to select/deselect all samples
  useEffect(() => {
    if (typeof pendingToggle === 'boolean') {
      setSamples((prev) => prev.map((sample) => ({ ...sample, selected: pendingToggle })));
      clearPendingToggle?.();
    }
  }, [pendingToggle, clearPendingToggle]);

  // Updates initial and current samples when samplesProp changes
  useEffect(() => {
    const newSamples = samplesProp.map((s) => ({ id: s.id, selected: s.selected }));
    setInitialSamples(newSamples);
    setSamples(newSamples);
  }, [samplesProp]);

  // Notifies parent if there are changes in sample selection
  useEffect(() => {
    if (hasChanges) {
      const changeData = getChangeData();
      onAccessChange?.(studyId, true, changeData);
    } else {
      onAccessChange?.(studyId, false);
    }
  }, [samples, hasChanges, studyId, onAccessChange]);

  // Handles toggling of individual sample selection
  const handleSampleToggle = (sampleId: string, index: number) => {
    const newSelected = !samples[index].selected;
    setSamples((prev) =>
      prev.map((sample, i) => (i === index ? { ...sample, selected: newSelected } : sample)),
    );
    onSampleToggle?.(studyId, sampleId, newSelected);
  };

  // Handles expanding/collapsing the sample list accordion
  const handleToggleSampleList = () => {
    setSampleListExpanded(!sampleListExpanded);
  };

  // Handles the indeterminate checkbox click to select/deselect all visible samples
  const handleSelectAll = (event: React.MouseEvent) => {
    // Prevent the click from propagating to the accordion
    event.stopPropagation();

    const newSelectedState = !checkboxState.checked && !checkboxState.indeterminate;

    // Only update the filtered samples
    setSamples((prev) =>
      prev.map((sample) => {
        // Only change selection for samples that match the current filter
        if (!searchValue.trim() || sample.id.toLowerCase().includes(searchValue.toLowerCase())) {
          return { ...sample, selected: newSelectedState };
        }
        return sample;
      }),
    );

    // Notify parent for each filtered sample
    filteredSamples.forEach((sample) => {
      if (onSampleToggle) {
        onSampleToggle(studyId, sample.id, newSelectedState);
      }
    });
  };

  return (
    <DropdownContainer>
      <SampleSectionHeader>
        <CustomTypography variant="bodySmall" color={corePalette.grey100}>
          To provide access to specific sample select from the list below.
        </CustomTypography>

        <CustomTypography
          variant="bodySmall"
          fontWeight="medium"
          sx={{ color: corePalette.green200 }}
        >
          {selectedCount}/{totalSamples} Samples selected
        </CustomTypography>
      </SampleSectionHeader>

      <StyledAccordion expanded={sampleListExpanded} onChange={handleToggleSampleList}>
        <StyledAccordionSummary expandIcon={<ChevronDown size={20} />}>
          <SampleListHeader>
            <IndeterminateCheckbox
              checked={checkboxState.checked}
              indeterminate={checkboxState.indeterminate}
              onClick={handleSelectAll}
            />
            <CustomTypography variant="bodyRegular" fontWeight="medium">
              Sample list
            </CustomTypography>
          </SampleListHeader>
        </StyledAccordionSummary>

        <StyledAccordionDetails>
          {filteredSamples.map((sample, index) => {
            // Find the original index in the full samples array for toggle functionality
            const originalIndex = samples.findIndex((s) => s.id === sample.id);
            const isLastCol = (index + 1) % 5 === 0;
            const isLastRow = index >= filteredSamples.length - (filteredSamples.length % 5 || 5);

            return (
              <SampleCell
                key={`${sample.id}-${index}`}
                sx={{
                  borderRight: isLastCol ? 'none' : '1px solid #CED8E2',
                  borderBottom: isLastRow ? 'none' : '1px solid #CED8E2',
                }}
              >
                <SampleItem
                  control={
                    <Checkbox
                      checked={sample.selected}
                      onChange={() => handleSampleToggle(sample.id, originalIndex)}
                      sx={
                        {
                          /*padding: 0,
                            '&.Mui-checked': {
                              color: corePalette.green150,
                            },*/
                        }
                      }
                    />
                  }
                  label={formatSampleId(sample.id, searchValue)}
                />
              </SampleCell>
            );
          })}
        </StyledAccordionDetails>
      </StyledAccordion>
    </DropdownContainer>
  );
};

export default StudySampleDropdown;
