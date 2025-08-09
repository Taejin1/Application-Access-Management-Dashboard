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

const DropdownContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px ',
});

const SampleSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
});

const StyledAccordion = styled(Accordion)({
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2',
  background: corePalette.white,
  backdropFilter: 'blur(50px)',
  boxShadow: 'none',
  '&:before': { display: 'none' },
  '&.Mui-expanded': { margin: 0 },
});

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

const StyledAccordionDetails = styled(AccordionDetails)({
  display: 'grid',
  alignSelf: 'stretch',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  background: '#FAFBFC',
  borderRadius: '0px 0px 8px 8px',
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: 0,
  alignItems: 'flex-start',
  alignContent: 'flex-start',
  flexWrap: 'wrap',
});

const SampleListHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  order: 1,
});

const IndeterminateCheckbox = styled(Checkbox)({
  padding: 0,
  '&.MuiCheckbox-indeterminate': { color: corePalette.grey100 },
  '& .MuiSvgIcon-root': { fontSize: '20px' },
});

const SampleCell = styled(Box)({
  display: 'flex',
  padding: '16px',
  alignItems: 'center',
  gap: '8px',
  flex: '1 0 0',
  alignSelf: 'stretch',
  borderRight: '1px solid #CED8E2',
  borderBottom: '1px solid #CED8E2',
});

const SampleItem = styled(FormControlLabel)({});

const SampleIdContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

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

// pre-escape once per query
const useHighlightRegex = (term: string) =>
  useMemo(() => {
    const t = (term || '').trim();
    if (!t) return null;
    return new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  }, [term]);

const highlightText = (text: string, regex: RegExp | null) => {
  if (!regex) return text;
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <span key={i} style={{ backgroundColor: '#d0fce6', fontWeight: 'bold' }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
};

const formatSampleId = (sampleId: string, regex: RegExp | null) => {
  const spaceIndex = sampleId.indexOf(' ');
  const underscoreIndex = sampleId.indexOf('_');
  let splitIndex = -1;
  if (spaceIndex !== -1 && underscoreIndex !== -1)
    splitIndex = Math.min(spaceIndex, underscoreIndex);
  else if (spaceIndex !== -1) splitIndex = spaceIndex;
  else if (underscoreIndex !== -1) splitIndex = underscoreIndex;

  if (splitIndex !== -1) {
    const primary = sampleId.substring(0, splitIndex);
    const secondary = sampleId.substring(splitIndex);
    return (
      <SampleIdContainer>
        <CustomTypography variant="bodySmall" fontWeight="medium" letterSpacing="0.14px" truncate>
          {highlightText(primary, regex)}
        </CustomTypography>
        <CustomTypography
          variant="bodySmall"
          fontWeight="medium"
          letterSpacing="0.14px"
          color={corePalette.grey100}
          truncate
        >
          {highlightText(secondary, regex)}
        </CustomTypography>
      </SampleIdContainer>
    );
  }
  return (
    <CustomTypography variant="bodySmall" fontWeight="medium" letterSpacing="0.14px">
      {highlightText(sampleId, regex)}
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
  const [samples, setSamples] = useState<Sample[]>(() =>
    samplesProp.map((s) => ({ id: s.id, selected: s.selected })),
  );
  // initial snapshot for diffs
  const [initialSamples, setInitialSamples] = useState<Sample[]>(() =>
    samplesProp.map((s) => ({ id: s.id, selected: s.selected })),
  );

  // sync to prop changes
  useEffect(() => {
    const next = samplesProp.map((s) => ({ id: s.id, selected: s.selected }));
    setSamples(next);
    setInitialSamples(next);
  }, [samplesProp]);

  // apply full/revoke from parent once, but keep visuals the same
  useEffect(() => {
    if (typeof pendingToggle === 'boolean') {
      startTransition(() => {
        setSamples((prev) => prev.map((s) => ({ ...s, selected: pendingToggle })));
      });
      clearPendingToggle?.();
    }
  }, [pendingToggle, clearPendingToggle]);

  const idIndexMap = useMemo(() => {
    const m = new Map<string, number>();
    samples.forEach((s, i) => m.set(s.id, i));
    return m;
  }, [samples]);

  const deferredQuery = useDeferredValue(searchValue);
  const highlightRegex = useHighlightRegex(deferredQuery);

  const filteredSamples = useMemo(() => {
    const q = (deferredQuery || '').trim().toLowerCase();
    if (!q) return samples;
    return samples.filter((s) => s.id.toLowerCase().includes(q));
  }, [samples, deferredQuery]);

  const selectedCount = useMemo(
    () => samples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0),
    [samples],
  );
  const initialSelectedCount = useMemo(
    () => initialSamples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0),
    [initialSamples],
  );

  const hasChanges = useMemo(() => {
    for (let i = 0; i < samples.length; i++) {
      if (samples[i].selected !== initialSamples[i]?.selected) return true;
    }
    return false;
  }, [samples, initialSamples]);

  const checkboxState = useMemo(() => {
    const len = filteredSamples.length;
    if (len === 0) return { checked: false, indeterminate: false };
    const checked = filteredSamples.reduce((acc, s) => acc + (s.selected ? 1 : 0), 0);
    if (checked === 0) return { checked: false, indeterminate: false };
    if (checked === len) return { checked: true, indeterminate: false };
    return { checked: false, indeterminate: true };
  }, [filteredSamples]);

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

  // notify parent only when the summary actually changes
  useEffect(() => {
    if (changeData) onAccessChange?.(studyId, true, changeData);
    else onAccessChange?.(studyId, false);
  }, [studyId, changeData]);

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

      if (onSampleToggle) {
        filteredSamples.forEach((s) => onSampleToggle(studyId, s.id, newSelected));
      }
    },
    [checkboxState, filteredSamples, onSampleToggle, studyId],
  );

  const [sampleListExpanded, setSampleListExpanded] = useState(true);
  const handleToggleSampleList = useCallback(() => {
    setSampleListExpanded((p) => !p);
  }, []);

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
            const originalIndex = idIndexMap.get(sample.id)!;
            const isLastCol = (index + 1) % 5 === 0;
            const isLastRow = index >= filteredSamples.length - (filteredSamples.length % 5 || 5);

            return (
              <SampleCell
                key={sample.id}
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
                    />
                  }
                  label={formatSampleId(sample.id, highlightRegex)}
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
