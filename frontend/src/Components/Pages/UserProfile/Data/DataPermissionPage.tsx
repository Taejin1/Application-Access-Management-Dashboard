import { Box, styled, InputAdornment, OutlinedInput } from '@mui/material';
import { Search, ChevronDown, RotateCcw } from 'lucide-react';
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useDeferredValue,
  startTransition,
  memo,
  lazy,
  Suspense,
} from 'react';
import CustomButton from '../../../Common/Button';
import CustomChip from '../../../Common/Chip';
import CustomTypography from '../../../Common/Typography';
import { corePalette, chipColours } from '../../../../Themes/colours';
import logoMiniSrc from '../../../Icons/logo_mini.svg';
import { usersClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import type { JSX } from 'react/jsx-runtime';
import GroupChipsTooltip from '../../Dashboard/ChipsTooltip';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import Connecter from '../../../Icons/connector.svg';

// Lazy load heavy components to improve initial page load
const StudySampleDropdownLazy = lazy(() => import('./StudySampleDropdown'));
const ConfirmAccessModalLazy = lazy(() => import('./ConfirmAccessModal'));

// Sample data structure interface
interface Sample {
  id: string;
  patient_id: string;
  selected: boolean;
  [key: string]: unknown;
}

// Sample data structure interface
interface SampleList {
  samples: Sample[];
  [key: string]: unknown;
}

// Study change tracking data structure
interface StudyChangeData {
  oldCount: number;
  newCount: number;
  addedSamples: string[];
  removedSamples: string[];
}

// Main study data structure
interface Study {
  id: string;
  name: string;
  accessLevel: string;
  sampleCount: string;
  totalSamples: string;
  firstSampleId: string;
  sampleLists: SampleList[];
}

// Role data structure from API
interface Role {
  studies: Array<{
    studyId: string;
    studyName: string;
    sampleLists?: SampleList[];
  }>;
}

// Main page container with background and padding
const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  backgroundColor: corePalette.grey10,
  padding: '32px 32px 0 32px',
  gap: '24px',
  position: 'relative',
  minHeight: 'calc(100vh - 200px)',
});

// Centered search input container
const SearchContainer = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  marginBottom: '8px',
  boxShadow: '0 0 0 0 rgba(0, 0, 0, 0.05)',
});

// Styled search input
const SearchInput = styled(OutlinedInput)({
  width: '500px',
  height: '54px',
  backgroundColor: corePalette.white,
  borderRadius: '8px',
  boxShadow: '0 0 20px 0 rgba(0, 0, 0, 0.05)',
  '& .MuiOutlinedInput-input': {
    padding: '8px 12px',
    fontSize: '16px',
    textAlign: 'left',
    '&::placeholder': { color: corePalette.grey100 },
  },
  '& .MuiInputAdornment-root': { alignSelf: 'center', marginRight: '8px' },
  '& .MuiOutlinedInput-notchedOutline': {
    border: `1px solid ${corePalette.grey50}`,
    borderRadius: '8px',
  },
});

// Study accordion container style
const StudyAccordionContainer = styled(Accordion)({
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2',
  background: corePalette.white,
  backdropFilter: 'blur(50px)',
});

// Study row header style
const StudyRow = styled(AccordionSummary)({
  display: 'flex',
  padding: '16px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  borderRadius: '8px 8px 0px 0px',
  '& .MuiAccordionSummary-expandIconWrapper': {
    order: 0,
    marginLeft: '16px',
    marginRight: 0,
  },
});

// Expanded content area with border separator
const ExpandedContent = styled(AccordionDetails)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '38px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px',
  borderTop: `1px solid ${corePalette.grey50}`,
});

// Styled study icon
const StudyIcon = styled(Box)({
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '16px',
  flexShrink: 0,
});

// Styled study information section
const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  flex: 1,
});

// Study details section layout
const StudyDetails = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

// Container for partial access display elements
const PartialAccessContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
});

// Partial access text box styling
const PartialAccessBox = styled(Box)({
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  padding: '4px 8px',
  height: '24px',
  display: 'flex',
  alignItems: 'center',
});

// Action buttons container
const ActionButtons = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginLeft: 'auto',
});

// Icon container for study icons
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
});

// Custom styled footer that sticks to the bottom of the page
const StickyFooter = styled(Box)<{ visible: boolean }>(({ visible }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: '20px 32px',
  display: visible ? 'flex' : 'none',
  alignItems: 'center',
  justifyContent: 'space-between',
  zIndex: 1000,
  minHeight: '80px',
  backgroundColor: 'rgba(255, 255, 255, 0.85)',
  boxShadow: '0 1px 24px 0 rgba(39, 57, 87, 0.08), 0 0 28px 0 rgba(39, 57, 87, 0.15)',
  backdropFilter: 'blur(0px)',
}));

// Updates container in footer
const UpdatesContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

// Container for study chips with highlighted border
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
});

// Footer action buttons container
const FooterActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

// Individual study chip styling
const StudyChip = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 8px',
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  border: `1px solid ${corePalette.grey50}`,
});

// Study chip icon container
const StudyChipIcon = styled(Box)({
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  backgroundColor: '#FFFFFF',
  border: '1px solid #E0E6ED',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

// Empty state container for no search results
const EmptyStateContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '48px 24px',
  textAlign: 'center',
});

// Generates access level display based on sample selection
const getAccessDisplayJSX = (
  studyId: string,
  totalSamples: string,
  selectedIds: Set<string> | undefined,
) => {
  const sampleCount = selectedIds ? selectedIds.size.toString() : '0';
  const displayAccessLevel =
    sampleCount === '0'
      ? 'NO ACCESS'
      : sampleCount === totalSamples
        ? 'FULL ACCESS'
        : 'PARTIAL ACCESS';

  // If Partial Access, show the count and connector
  if (displayAccessLevel === 'PARTIAL ACCESS') {
    return (
      <PartialAccessContainer>
        <PartialAccessBox sx={{ marginRight: '-3px' }}>
          <CustomTypography
            variant="bodySmall"
            fontWeight="bold"
            sx={{ color: corePalette.grey200 }}
          >
            {displayAccessLevel}
          </CustomTypography>
        </PartialAccessBox>
        <Box component="img" src={Connecter} alt="Access Sample Connector" />
        <PartialAccessBox sx={{ marginLeft: '-3px' }}>
          <CustomTypography
            variant="bodySmall"
            fontWeight="bold"
            sx={{ color: corePalette.grey200 }}
          >
            {sampleCount}/{totalSamples} SAMPLES
          </CustomTypography>
        </PartialAccessBox>
      </PartialAccessContainer>
    );
  }

  // Full access chip
  if (displayAccessLevel === 'FULL ACCESS') {
    return (
      <CustomChip
        label="FULL ACCESS"
        colour={chipColours.chipGreenText}
        backgroundColour={chipColours.chipGreenBg}
        fontWeight="bold"
        size="small"
      />
    );
  }

  // No access chip
  return (
    <CustomChip
      label="NO ACCESS"
      colour={corePalette.red200}
      backgroundColour={corePalette.red10}
      fontWeight="bold"
      size="small"
    />
  );
};

// Memoized study row component for performance
const StudyRowItem = memo(
  function StudyRowItem(props: {
    study: Study;
    expanded: boolean;
    onToggleExpanded: () => void;
    selectedSet: Set<string> | undefined;
    originalSet: Set<string> | undefined;
    pendingToggle?: boolean;
    hasChanges: boolean;
    onReset: () => void;
    onFull: () => void;
    onNone: () => void;
    onAccessChange: (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => void;
    onSampleToggle: (studyId: string, sampleId: string, selected: boolean) => void;
    clearPendingToggle: () => void;
    searchValue: string;
  }) {
    const {
      study,
      expanded,
      onToggleExpanded,
      selectedSet,
      pendingToggle,
      hasChanges,
      onReset,
      onFull,
      onNone,
      onAccessChange,
      onSampleToggle,
      clearPendingToggle,
      searchValue,
    } = props;

    const totalSamples = study.totalSamples || '0';
    const allSampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
    const selectedCount = selectedSet?.size ?? 0;
    const hasFullAccess = selectedCount === allSampleIds.length;
    const hasNoAccess = selectedCount === 0;

    return (
      <StudyAccordionContainer
        expanded={expanded}
        onChange={onToggleExpanded}
        // unmount collapsed details so dropdown doesn’t exist until needed
        TransitionProps={{ unmountOnExit: true }}
      >
        <StudyRow expandIcon={<ChevronDown color={corePalette.offBlack200} size={20} />}>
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
              truncate
              tooltipText={study.name}
              sx={{ color: corePalette.offBlack100 }}
            >
              {study.name}
            </CustomTypography>

            <StudyDetails>{getAccessDisplayJSX(study.id, totalSamples, selectedSet)}</StudyDetails>
          </StudyInfo>

          {/* Action buttons with conditional reset button */}
          <ActionButtons onClick={(e) => e.stopPropagation()}>
            {hasChanges && (
              <>
                <CustomButton
                  variant="text"
                  size="small"
                  label="Reset"
                  onClick={onReset}
                  startIcon={<RotateCcw size={16} />}
                  sx={{
                    color: corePalette.grey100,
                    '&:hover': { backgroundColor: corePalette.grey30 },
                  }}
                />
                <Box
                  sx={{
                    width: '1px',
                    height: '24px',
                    backgroundColor: corePalette.grey50,
                    margin: '0 4px',
                  }}
                />
              </>
            )}

            {/* Give full access button with conditional styling */}
            <CustomButton
              variant="outline"
              size="small"
              label="Give full access"
              disabled={hasFullAccess}
              sx={{
                color: hasFullAccess ? corePalette.grey100 : corePalette.green200,
                borderColor: hasFullAccess ? corePalette.grey50 : corePalette.green200,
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
              onClick={onFull}
            />

            {/* Revoke access button with conditional styling */}
            <CustomButton
              variant="outline"
              size="small"
              label="Revoke access"
              disabled={hasNoAccess}
              sx={{
                color: hasNoAccess ? corePalette.grey50 : corePalette.red200,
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
                  color: corePalette.grey50,
                },
              }}
              onClick={onNone}
            />
          </ActionButtons>
        </StudyRow>

        <ExpandedContent>
          <Suspense fallback={null}>
            <StudySampleDropdownLazy
              studyId={study.id}
              studyName={study.name}
              accessLevel={study.accessLevel}
              sampleCount={study.sampleCount || '0'}
              totalSamples={totalSamples}
              iconSrc={logoMiniSrc}
              onAccessChange={onAccessChange}
              onSampleToggle={onSampleToggle}
              samples={study.sampleLists?.[0]?.samples ?? []}
              pendingToggle={pendingToggle}
              clearPendingToggle={clearPendingToggle}
              searchValue={searchValue}
            />
          </Suspense>
        </ExpandedContent>
      </StudyAccordionContainer>
    );
  },
  (a, b) => {
    return (
      a.study === b.study &&
      a.expanded === b.expanded &&
      a.pendingToggle === b.pendingToggle &&
      a.hasChanges === b.hasChanges &&
      a.searchValue === b.searchValue &&
      (a.selectedSet?.size ?? 0) === (b.selectedSet?.size ?? 0)
    );
  },
);

const DataPermissionPage = (): JSX.Element => {
  const [modifiedStudies, setModifiedStudies] = useState<Set<string>>(new Set());
  const [studyChanges, setStudyChanges] = useState<Map<string, StudyChangeData>>(new Map());
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [studies, setStudies] = useState<Study[]>([]);
  const { id } = useParams();
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(null);
  const [pendingToggle, setPendingToggle] = useState<Map<string, boolean>>(new Map());
  const [searchValue, setSearchValue] = useState('');
  const deferredSearch = useDeferredValue(searchValue);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toggledSamplesMap, setToggledSamplesMap] = useState<Map<string, Set<string>>>(new Map());
  const [originalSamplesMap, setOriginalSamplesMap] = useState<Map<string, Set<string>>>(new Map());

  const MAX_UPDATES_CHIPS = 5;

  // Get ordered list of modified study names for display
  const orderedStudies = useMemo(
    () =>
      Array.from(modifiedStudies)
        .map((sid) => studies.find((s) => s.id === sid)?.name)
        .filter((name): name is string => Boolean(name)),
    [modifiedStudies, studies],
  );

  const visibleStudies = orderedStudies.slice(0, MAX_UPDATES_CHIPS);
  const hiddenCount = Math.max(0, orderedStudies.length - visibleStudies.length);

  // Check if study has samples matching search term
  const studyHasMatchingSamples = useCallback((study: Study, searchTerm: string): boolean => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const samples = study.sampleLists?.[0]?.samples || [];
    for (let i = 0; i < samples.length; i++) {
      if (
        String(samples[i].id).toLowerCase().includes(q) ||
        String(samples[i].patient_id).toLowerCase().includes(q)
      )
        return true;
    }
    return false;
  }, []);

  // Filter studies based on search term
  const filteredStudies = useMemo(() => {
    if (!deferredSearch.trim()) return studies;
    return studies.filter((study) => studyHasMatchingSamples(study, deferredSearch));
  }, [studies, deferredSearch, studyHasMatchingSamples]);

  // Fetch studies data from API
  useEffect(() => {
    let isMounted = true;
    async function fetchStudies() {
      const userId = id ?? 'your-default-user-id';
      const data = await usersClient.getRolesStudiesSamples(userId);
      if (!isMounted) return;

      const studiesList: Study[] = [];
      const toggledMap = new Map<string, Set<string>>();
      const originalMap = new Map<string, Set<string>>();
      const processedStudyIds = new Set<string>();

      // Process API response and build study data structures
      data.forEach((role: Role) => {
        role.studies.forEach((study) => {
          if (!processedStudyIds.has(study.studyId)) {
            processedStudyIds.add(study.studyId);

            const rawSamples = study.sampleLists?.[0]?.samples ?? [];
            const selectedSet = new Set<string>();
            rawSamples.forEach((s: Sample) => {
              if (s.selected === true) selectedSet.add(s.id);
            });

            toggledMap.set(study.studyId, selectedSet);
            originalMap.set(study.studyId, new Set(selectedSet));

            studiesList.push({
              id: study.studyId,
              name: study.studyName,
              accessLevel: 'NO ACCESS',
              sampleCount: selectedSet.size.toString(),
              totalSamples: String(rawSamples.length),
              firstSampleId: rawSamples[0]?.id ?? '',
              sampleLists: study.sampleLists ?? [],
            });
          }
        });
      });

      setStudies(studiesList);
      setToggledSamplesMap(toggledMap);
      setOriginalSamplesMap(originalMap);
    }
    fetchStudies();
    return () => {
      isMounted = false;
    };
  }, [id, refreshTrigger]);

  // Handle bulk sample access updates (full access or revoke)
  const handleUpdateSampleAccess = useCallback(
    (studyId: string, giveFullAccess: boolean) => {
      const study = studies.find((s) => s.id === studyId);
      if (!study) return;

      // Set pending toggle state
      setPendingToggle((prev) => {
        const newMap = new Map(prev);
        newMap.set(studyId, giveFullAccess);
        return newMap;
      });

      // Update selected sets in a transition to avoid flickering
      startTransition(() => {
        setToggledSamplesMap((prev) => {
          const newMap = new Map(prev);
          const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
          if (giveFullAccess) newMap.set(studyId, new Set(sampleIds));
          else newMap.set(studyId, new Set());
          return newMap;
        });

        // Calculate change data for tracking
        const originalSelectedSet = originalSamplesMap.get(studyId) || new Set<string>();
        const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
        const oldCount = originalSelectedSet.size;
        const newCount = giveFullAccess ? sampleIds.length : 0;

        if (oldCount !== newCount) {
          setModifiedStudies((prev) => {
            const next = new Set(prev);
            next.add(studyId);
            return next;
          });

          const addedSamples = giveFullAccess
            ? sampleIds.filter((id) => !originalSelectedSet.has(id))
            : [];
          const removedSamples = giveFullAccess ? [] : Array.from(originalSelectedSet);

          setStudyChanges((prev) => {
            const next = new Map(prev);
            next.set(studyId, { oldCount, newCount, addedSamples, removedSamples });
            return next;
          });
        } else {
          // If no changes, remove from modifiedStudies
          setModifiedStudies((prev) => {
            const next = new Set(prev);
            next.delete(studyId);
            return next;
          });
          setStudyChanges((prev) => {
            const next = new Map(prev);
            next.delete(studyId);
            return next;
          });
        }
      });
    },
    [studies, originalSamplesMap],
  );

  // Reset individual study to original state
  const handleResetStudy = useCallback(
    (studyId: string) => {
      const originalSet = originalSamplesMap.get(studyId) || new Set<string>();

      startTransition(() => {
        setToggledSamplesMap((prev) => {
          const next = new Map(prev);
          next.set(studyId, new Set(originalSet));
          return next;
        });

        // Update study sample lists to reflect reset state
        setStudies((prevStudies) =>
          prevStudies.map((study) => {
            if (study.id !== studyId) return study;
            const newSampleLists = study.sampleLists.map((list) => ({
              ...list,
              samples: list.samples.map((sample) => ({
                ...sample,
                selected: originalSet.has(sample.id),
              })),
            }));
            return { ...study, sampleLists: newSampleLists };
          }),
        );

        // Clear tracking states for this study
        setPendingToggle((prev) => {
          const next = new Map(prev);
          next.delete(studyId);
          return next;
        });
        setStudyChanges((prev) => {
          const next = new Map(prev);
          next.delete(studyId);
          return next;
        });
        setModifiedStudies((prev) => {
          const next = new Set(prev);
          next.delete(studyId);
          return next;
        });
      });
    },
    [originalSamplesMap],
  );

  // Handle access change notifications from child components
  const handleAccessChange = useCallback(
    (studyId: string, hasChanges: boolean, changeData?: StudyChangeData) => {
      setModifiedStudies((prev) => {
        const next = new Set(prev);
        if (hasChanges) next.add(studyId);
        else next.delete(studyId);
        return next;
      });

      setStudyChanges((prev) => {
        const next = new Map(prev);
        if (hasChanges && changeData) next.set(studyId, changeData);
        else next.delete(studyId);
        return next;
      });
    },
    [],
  );

  // Reset all changes to original state
  const handleResetAllChanges = useCallback(() => {
    startTransition(() => {
      setToggledSamplesMap(new Map(originalSamplesMap));
      setStudies((prevStudies) =>
        prevStudies.map((study) => {
          const originalSet = originalSamplesMap.get(study.id) || new Set<string>();
          const newSampleLists = study.sampleLists.map((list) => ({
            ...list,
            samples: list.samples.map((sample) => ({
              ...sample,
              selected: originalSet.has(sample.id),
            })),
          }));
          return { ...study, sampleLists: newSampleLists };
        }),
      );
      setModifiedStudies(new Set());
      setStudyChanges(new Map());
      setPendingToggle(new Map());
    });
  }, [originalSamplesMap]);

  // Show updated access modal
  const handleUpdateAccess = useCallback(() => {
    setShowConfirmModal(true);
  }, []);

  // Cancel confirm modal
  const handleCancelConfirm = useCallback(() => {
    setShowConfirmModal(false);
  }, []);

  // Confirm and apply access changes
  const handleConfirmAccess = useCallback(async () => {
    const userId = id ?? 'your-default-user-id';

    // Send API requests for all modified studies
    await Promise.all(
      studies
        .filter((study) => modifiedStudies.has(study.id))
        .map((study) => {
          const change = studyChanges.get(study.id);
          if (!change) return Promise.resolve();
          const payload = [
            ...change.addedSamples.map((sampleId) => ({
              biosample_id: sampleId,
              is_readonly: false,
            })),
            ...change.removedSamples.map((sampleId) => ({
              biosample_id: sampleId,
              is_readonly: true,
            })),
          ];
          return usersClient.updateUserSampleAccess(userId, study.id, payload);
        }),
    );

    // Sync local state with new server state
    startTransition(() => {
      setToggledSamplesMap((prev) => {
        const next = new Map(prev);
        studies.forEach((study) => {
          const change = studyChanges.get(study.id);
          if (!change) return;
          const updatedSet = new Set<string>();
          const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
          if (change.newCount === 0) next.set(study.id, new Set());
          else if (change.newCount === sampleIds.length) {
            sampleIds.forEach((id) => updatedSet.add(id));
            next.set(study.id, updatedSet);
          } else {
            change.addedSamples.forEach((id) => updatedSet.add(id));
            next.set(study.id, updatedSet);
          }
        });
        return next;
      });

      setOriginalSamplesMap((prev) => {
        const next = new Map(prev);
        studies.forEach((study) => {
          const change = studyChanges.get(study.id);
          if (!change) return;
          const updatedSet = new Set<string>();
          const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
          if (change.newCount === 0) next.set(study.id, new Set());
          else if (change.newCount === sampleIds.length) {
            sampleIds.forEach((id) => updatedSet.add(id));
            next.set(study.id, updatedSet);
          } else {
            change.addedSamples.forEach((id) => updatedSet.add(id));
            next.set(study.id, updatedSet);
          }
        });
        return next;
      });

      setShowConfirmModal(false);
      setModifiedStudies(new Set());
      setStudyChanges(new Map());
      setPendingToggle(new Map());

      // Update the studies state to reflect new selected values
      setStudies((prevStudies) =>
        prevStudies.map((study) => {
          const change = studyChanges.get(study.id);
          if (!change) return study;

          // Get the updated selected set for this study
          const updatedSelectedSet = toggledSamplesMap.get(study.id) || new Set<string>();

          const newSampleLists = study.sampleLists.map((list) => ({
            ...list,
            samples: list.samples.map((sample) => ({
              ...sample,
              selected: updatedSelectedSet.has(sample.id),
            })),
          }));
          return { ...study, sampleLists: newSampleLists };
        }),
      );

      setRefreshTrigger((prev) => prev + 1);
    });
  }, [id, studies, modifiedStudies, studyChanges]);

  // Handle individual sample toggle
  const handleSampleToggle = useCallback(
    (studyId: string, sampleId: string, selected: boolean) => {
      setToggledSamplesMap((prev) => {
        const newMap = new Map(prev);
        const currentSet = new Set(prev.get(studyId) || []);
        if (selected) currentSet.add(sampleId);
        else currentSet.delete(sampleId);
        newMap.set(studyId, currentSet);

        // Track difference from original state
        const originalSamples = originalSamplesMap.get(studyId) || new Set<string>();
        const addedSamples = Array.from(currentSet).filter((id) => !originalSamples.has(id));
        const removedSamples = Array.from(originalSamples).filter((id) => !currentSet.has(id));

        setStudyChanges((prev2) => {
          const next = new Map(prev2);
          if (addedSamples.length > 0 || removedSamples.length > 0) {
            next.set(studyId, {
              oldCount: originalSamples.size,
              newCount: currentSet.size,
              addedSamples,
              removedSamples,
            });
          } else {
            next.delete(studyId);
          }
          return next;
        });

        return newMap;
      });

      setModifiedStudies((prev) => {
        const next = new Set(prev);
        const originalSamples = originalSamplesMap.get(studyId) || new Set<string>();
        const currentSet = new Set(toggledSamplesMap.get(studyId) || []);
        if (selected) currentSet.add(sampleId);
        else currentSet.delete(sampleId);

        const hasChanges =
          originalSamples.size !== currentSet.size ||
          !Array.from(originalSamples).every((id2) => currentSet.has(id2));

        if (hasChanges) next.add(studyId);
        else next.delete(studyId);
        return next;
      });
    },
    [originalSamplesMap, toggledSamplesMap],
  );

  // Create callback for clearing pending toggle state
  const makeClearPendingToggle = useCallback(
    (sid: string) => () => {
      setPendingToggle((prev) => {
        const newMap = new Map(prev);
        newMap.delete(sid);
        return newMap;
      });
    },
    [],
  );

  return (
    <>
      {/* Main content */}
      <PageContainer>
        <SearchContainer>
          <SearchInput
            placeholder="Search patient ID or Sample ID"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Search size={20} color="#000000" />
              </InputAdornment>
            }
          />
        </SearchContainer>

        {/* Empty state */}
        {filteredStudies.length === 0 && deferredSearch.trim() ? (
          <EmptyStateContainer>
            <CustomTypography
              variant="bodyRegular"
              fontWeight="medium"
              sx={{ color: corePalette.grey100, marginBottom: '8px' }}
            >
              No studies found
            </CustomTypography>
            <CustomTypography variant="bodySmall" sx={{ color: corePalette.grey100 }}>
              No studies contain samples matching '{deferredSearch}'
            </CustomTypography>
          </EmptyStateContainer>
        ) : (
          filteredStudies.map((study) => {
            const selectedSet = toggledSamplesMap.get(study.id);
            const hasChanges = modifiedStudies.has(study.id);
            const expanded = expandedStudyId === study.id;

            return (
              <StudyRowItem
                key={study.id}
                study={study}
                expanded={expanded}
                onToggleExpanded={() =>
                  startTransition(() =>
                    setExpandedStudyId((prev) => (prev === study.id ? null : study.id)),
                  )
                }
                selectedSet={selectedSet}
                originalSet={originalSamplesMap.get(study.id)}
                pendingToggle={pendingToggle.get(study.id)}
                hasChanges={hasChanges}
                onReset={() => handleResetStudy(study.id)}
                onFull={() => handleUpdateSampleAccess(study.id, true)}
                onNone={() => handleUpdateSampleAccess(study.id, false)}
                onAccessChange={handleAccessChange}
                onSampleToggle={handleSampleToggle}
                clearPendingToggle={makeClearPendingToggle(study.id)}
                searchValue={deferredSearch}
              />
            );
          })
        )}
      </PageContainer>

      {/* Show sticky footer */}
      <StickyFooter visible={modifiedStudies.size > 0}>
        <UpdatesContainer>
          <CustomTypography
            variant="bodyRegular"
            fontWeight="medium"
            sx={{ color: corePalette.offBlack100 }}
          >
            Updates made to:
          </CustomTypography>

          {/* Show visible studies */}
          <ChipsContainer>
            {visibleStudies.map((name, idx) => (
              <StudyChip key={`${name}-${idx}`}>
                <StudyChipIcon>
                  <Box
                    component="img"
                    src={logoMiniSrc}
                    alt="Study icon"
                    sx={{ width: 12, height: 12 }}
                  />
                </StudyChipIcon>
                <CustomTypography
                  variant="label"
                  fontWeight="bold"
                  sx={{ color: corePalette.offBlack100 }}
                >
                  {name}
                </CustomTypography>
              </StudyChip>
            ))}

            {/* Show count of hidden studies */}
            {hiddenCount > 0 && (
              <GroupChipsTooltip
                titleText="STUDIES"
                groups={orderedStudies}
                matchAnchorWidth={false}
                tooltipMaxWidth={360} // can be removed to make horizontal instead of vertical
                getChipProps={() => ({
                  icon: (
                    <Box component="img" src={logoMiniSrc} alt="" sx={{ width: 12, height: 12 }} />
                  ),
                  colour: corePalette.offBlack100,
                  backgroundColour: corePalette.grey30,
                })}
              >
                <Box
                  component="span"
                  sx={{
                    color: corePalette.grey100,
                    fontSize: '14px',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    ml: '8px',
                    cursor: 'default',
                  }}
                >
                  +{hiddenCount}
                </Box>
              </GroupChipsTooltip>
            )}
          </ChipsContainer>
        </UpdatesContainer>

        {/* Footer actions */}
        <FooterActions>
          {modifiedStudies.size > 0 && (
            <CustomButton
              variant="subtle"
              size="medium"
              label="Reset all changes"
              onClick={handleResetAllChanges}
              sx={{
                color: corePalette.grey200,
                backgroundColor: corePalette.grey30,
                '&:hover': { backgroundColor: corePalette.grey50 },
              }}
            />
          )}
          {/* Update access */}
          <CustomButton
            variant="bold"
            size="medium"
            label="Update access"
            onClick={handleUpdateAccess}
          />
        </FooterActions>
      </StickyFooter>

      {/* Confirm access modal */}
      {showConfirmModal && (
        <Suspense fallback={null}>
          <ConfirmAccessModalLazy
            open
            onClose={handleCancelConfirm}
            onConfirm={handleConfirmAccess}
            studyChanges={Array.from(studyChanges.entries()).map(([studyId, changeData]) => {
              const study = studies.find((s) => s.id === studyId)!;
              const list = (study.sampleLists?.[0]?.samples ?? []) as Array<{
                id: string;
                [key: string]: any;
              }>;
              const byId = new Map(list.map((s) => [s.id, s]));
              const addedWithPatient = changeData.addedSamples.map((id) => ({
                id,
                patient_id: (byId.get(id)?.patient_id as string) ?? '',
              }));
              const removedWithPatient = changeData.removedSamples.map((id) => ({
                id,
                patient_id: (byId.get(id)?.patient_id as string) ?? '',
              }));
              return {
                id: studyId.toLowerCase(),
                name: study?.name,
                icon: logoMiniSrc,
                oldCount: changeData.oldCount,
                newCount: changeData.newCount,
                addedSamples: addedWithPatient,
                removedSamples: removedWithPatient,
              };
            })}
          />
        </Suspense>
      )}
    </>
  );
};

export default DataPermissionPage;
