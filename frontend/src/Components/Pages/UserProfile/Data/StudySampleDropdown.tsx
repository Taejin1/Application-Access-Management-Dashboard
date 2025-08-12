import React from 'react';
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
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useDeferredValue,
  startTransition,
} from 'react';
import CustomTypography from '../../../Common/Typography';
import { corePalette } from '../../../../Themes/colours';
import type { JSX } from 'react/jsx-runtime';

// Main dropdwon container
const DropdownContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px ',
});

// Header section for sample selection
const SampleSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
});

// Sample list accordion container
const StyledAccordion = styled(Accordion)({
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: `1px solid ${corePalette.grey50}`,
  background: corePalette.white,
  backdropFilter: 'blur(50px)',
  boxShadow: 'none',
  '&:before': { display: 'none' },
  '&.Mui-expanded': { margin: 0 },
});

// Accordion header with select all checkbox
const StyledAccordionSummary = styled(AccordionSummary)({
  display: 'flex',
  padding: '12px 16px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  '& .MuiAccordionSummary-expandIconWrapper': {
    order: 0,
    marginLeft: 'auto',
    marginRight: 0,
  },
  '& .MuiAccordionSummary-content': {
    alignItems: 'center',
    margin: 0,
    justifyContent: 'space-between',
    '&.Mui-expanded': { margin: 0 },
  },
});

// Grid layout for sample checkboxes
const StyledAccordionDetails = styled(AccordionDetails)({
  display: 'grid',
  alignSelf: 'stretch',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  background: corePalette.grey10,
  borderRadius: '0px 0px 8px 8px',
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: 0,
  alignItems: 'flex-start',
  alignContent: 'flex-start',
  flexWrap: 'wrap',
});

// Header container for sample list with checkbox
const SampleListHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  order: 1,
});

// Checkbox with indeterminate state styling
const IndeterminateCheckbox = styled(Checkbox)({
  padding: 0,
  '&.MuiCheckbox-indeterminate': { color: corePalette.grey100 },
  '& .MuiSvgIcon-root': { fontSize: '20px' },
});

// Individual sample cell in the grid
const SampleCell = styled(Box)({
  display: 'flex',
  padding: '16px',
  alignItems: 'center',
  gap: '8px',
  flex: '1 1 0',
  alignSelf: 'stretch',
  borderRight: `1px solid ${corePalette.grey50}`,
  borderBottom: `1px solid ${corePalette.grey50}`,
  minWidth: 0,
  overflow: 'hidden',
});

// Sample checkbox with label
const SampleItem = styled(FormControlLabel)({});

// Container for sample ID
const SampleIdContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  flex: '1 1 auto',
  minWidth: 0,
  overflow: 'hidden',
});

// Interface for study change tracking
interface StudyChangeData {
  oldCount: number;
  newCount: number;
  addedSamples: string[];
  removedSamples: string[];
}

interface DropdownSample {
  id: string;
  patient_id: string;
  selected: boolean;
}

// Props interface for the dropdown component
interface StudySampleDropdownProps {
  studyId: string;
  studyName: string;
  accessLevel: string;
  sampleCount: string;
  totalSamples: string;
  iconSrc: string;
  samples: DropdownSample[];
  onAccessChange?: (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => void;
  pendingToggle?: boolean;
  onSampleToggle?: (studyId: string, sampleId: string, selected: boolean) => void;
  clearPendingToggle?: () => void;
  searchValue?: string;
}

// Create regex for highlighting search terms in sample IDs
const useHighlightRegex = (term: string) =>
  useMemo(() => {
    const t = (term || '').trim();
    if (!t) return null;
    return new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  }, [term]);

// Highlight matching text with background colour
const highlightText = (text: string, regex: RegExp | null) => {
  if (!regex) return text;
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <span key={i} style={{ backgroundColor: corePalette.green10, fontWeight: 'bold' }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
};

const formatSampleId = (sampleId: string, patientId: string, regex: RegExp | null) => {
  return (
    <SampleIdContainer paddingRight="6px">
      <CustomTypography truncate tooltipText={patientId + ' ' + sampleId} fontSize="12px">
        <CustomTypography
          variant="bodySmall"
          fontWeight="medium"
          letterSpacing="0.14px"
          paddingRight="6px"
        >
          {highlightText(patientId, regex)}
        </CustomTypography>
        <CustomTypography
          variant="bodySmall"
          fontWeight="medium"
          letterSpacing="0.14px"
          color={corePalette.grey100}
        >
          {highlightText(sampleId, regex)}
        </CustomTypography>
      </CustomTypography>
    </SampleIdContainer>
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
  const [samples, setSamples] = useState<DropdownSample[]>(() =>
    samplesProp.map((s: any) => ({ id: s.id, patient_id: s.patient_id, selected: s.selected })),
  );
  // initial snapshot for diffs
  const [initialSamples, setInitialSamples] = useState<DropdownSample[]>(() =>
    samplesProp.map((s: any) => ({ id: s.id, patient_id: s.patient_id, selected: s.selected })),
  );

  // Sync with prop changes from parent
  useEffect(() => {
    const next = samplesProp.map((s: any) => ({
      id: s.id,
      patient_id: s.patient_id,
      selected: s.selected,
    }));
    const sorted = next.sort((a, b) => a.id.localeCompare(b.id));
    setSamples(sorted);
    setInitialSamples(sorted);
  }, [samplesProp]);

  // Apply bulk toggle operations from parent (full/revoke access)
  useEffect(() => {
    if (typeof pendingToggle === 'boolean') {
      startTransition(() => {
        setSamples((prev) => prev.map((s) => ({ ...s, selected: pendingToggle })));
      });
      clearPendingToggle?.();
    }
  }, [pendingToggle, clearPendingToggle]);

  // Create index map for efficient sample lookups
  const idIndexMap = useMemo(() => {
    const m = new Map<string, number>();
    samples.forEach((s, i) => m.set(s.id, i));
    return m;
  }, [samples]);

  // Deferred search value for performance
  const deferredQuery = useDeferredValue(searchValue);
  const highlightRegex = useHighlightRegex(deferredQuery);

  // Filter samples based on search query
  const filteredSamples = useMemo(() => {
    const q = (deferredQuery || '').trim().toLowerCase();
    if (!q) return samples;
    return samples.filter(
      (s) => s.id.toLowerCase().includes(q) || s.patient_id.toLowerCase().includes(q),
    );
  }, [samples, deferredQuery]);

  // Count selected samples
  const selectedCount = useMemo(
    () => samples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0),
    [samples],
  );

  // Count initially selected samples
  const initialSelectedCount = useMemo(
    () => initialSamples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0),
    [initialSamples],
  );

  // Check if any changes have been made
  const hasChanges = useMemo(() => {
    for (let i = 0; i < samples.length; i++) {
      if (samples[i].selected !== initialSamples[i]?.selected) return true;
    }
    return false;
  }, [samples, initialSamples]);

  // Calculate checkbox state for select all functionality
  const checkboxState = useMemo(() => {
    const len = filteredSamples.length;
    if (len === 0) return { checked: false, indeterminate: false };
    const checked = filteredSamples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0);
    if (checked === 0) return { checked: false, indeterminate: false };
    if (checked === len) return { checked: true, indeterminate: false };
    return { checked: false, indeterminate: true };
  }, [filteredSamples]);

  // Calculate change data for parent component
  const changeData: StudyChangeData | undefined = useMemo(() => {
    if (!hasChanges) return undefined;
    const added: string[] = [];
    const removed: string[] = [];
    for (let i = 0; i < samples.length; i++) {
      const was = initialSamples[i]?.selected;
      const now = samples[i].selected;
      if (!was && now) added.push(samples[i].id);
      if (was && !now) removed.push(samples[i].id);
    }
    return {
      oldCount: initialSelectedCount,
      newCount: selectedCount,
      addedSamples: added,
      removedSamples: removed,
    };
  }, [hasChanges, samples, initialSamples, initialSelectedCount, selectedCount]);

  // Notify parent of changes
  useEffect(() => {
    if (changeData) onAccessChange?.(studyId, true, changeData);
    else onAccessChange?.(studyId, false);
  }, [studyId, changeData]);

  // Handle individual sample checkbox toggle
  const handleSampleToggle = useCallback(
    (sampleId: string, indexInFull: number) => {
      const nextChecked = !samples[indexInFull].selected;
      setSamples((prev) =>
        prev.map((s, i) => (i === indexInFull ? { ...s, selected: nextChecked } : s)),
      );
      onSampleToggle?.(studyId, sampleId, nextChecked);
    },
    [samples, onSampleToggle, studyId],
  );

  // Handle select all checkbox toggle
  const handleSelectAll = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      const newSelected = !checkboxState.checked && !checkboxState.indeterminate;
      const visibleIds = new Set(filteredSamples.map((s) => s.id));

      startTransition(() => {
        setSamples((prev) =>
          prev.map((s) => (visibleIds.has(s.id) ? { ...s, selected: newSelected } : s)),
        );
      });

      // Ntofiy parent of all visible sample toggles
      if (onSampleToggle) {
        filteredSamples.forEach((s) => onSampleToggle(studyId, s.id, newSelected));
      }
    },
    [checkboxState, filteredSamples, onSampleToggle, studyId],
  );

  // Track sample list accordion expansion state
  const [sampleListExpanded, setSampleListExpanded] = useState(true);
  const handleToggleSampleList = useCallback(() => {
    setSampleListExpanded((p) => !p);
  }, []);

  return (
    <DropdownContainer>
      {/* Header with instructions and selection count */}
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

      {/* Sample list accordion */}
      <StyledAccordion expanded={sampleListExpanded} onChange={handleToggleSampleList}>
        <StyledAccordionSummary expandIcon={<ChevronDown size={20} />}>
          <SampleListHeader>
            {/* Select all checkbox with indeterminate state */}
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

        {/* Sample grid with checkboxes */}
        <StyledAccordionDetails>
          {filteredSamples.map((sample, index) => {
            const originalIndex = idIndexMap.get(sample.id)!;
            const isLastCol = (index + 1) % 5 === 0;
            const isLastRow = index >= filteredSamples.length - (filteredSamples.length % 5 || 5);

            return (
              <SampleCell
                key={sample.id}
                sx={{
                  borderRight: isLastCol ? 'none' : `1px solid ${corePalette.grey50}`,
                  borderBottom: isLastRow ? 'none' : `1px solid ${corePalette.grey50}`,
                }}
              >
                <SampleItem
                  control={
                    <Checkbox
                      checked={sample.selected}
                      onChange={() => handleSampleToggle(sample.id, originalIndex)}
                    />
                  }
                  label={formatSampleId(sample.id, sample.patient_id, highlightRegex)}
                />
              </SampleCell>
            );
          })}
        </StyledAccordionDetails>
      </StyledAccordion>
    </DropdownContainer>
  );
};

export default React.memo(StudySampleDropdown);
