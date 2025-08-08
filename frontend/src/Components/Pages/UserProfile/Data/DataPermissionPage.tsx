import { Box, IconButton, styled, InputAdornment, OutlinedInput } from '@mui/material';
import { Search, ChevronDown, RotateCcw } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import CustomButton from '../../../Common/Button';
import CustomChip from '../../../Common/Chip';
import CustomTypography from '../../../Common/Typography';
import { corePalette, chipColours } from '../../../../Themes/colours';
import logoMiniSrc from '../../../Icons/logo_mini.svg';
import StudySampleDropdown from './StudySampleDropdown';
import ConfirmAccessModal from './ConfirmAccessModal';
import { usersClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import type { JSX } from 'react/jsx-runtime';
import GroupChipsTooltip from '../../Dashboard/ChipsTooltip';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import Connecter from '../../../Icons/connector.svg';

interface Sample {
  id: string;
  selected: boolean;
  [key: string]: unknown;
}

interface SampleList {
  samples: Sample[];
  [key: string]: unknown;
}

interface StudyChangeData {
  oldCount: number;
  newCount: number;
  addedSamples: string[];
  removedSamples: string[];
}

interface Study {
  id: string;
  name: string;
  accessLevel: string;
  sampleCount: string;
  totalSamples: string;
  firstSampleId: string;
  sampleLists: SampleList[];
}

interface Role {
  studies: Array<{
    studyId: string;
    studyName: string;
    sampleLists?: SampleList[];
  }>;
}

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

const SearchContainer = styled(Box)({
  //width: '100%',
  display: 'flex',
  justifyContent: 'center',
  marginBottom: '8px',

  boxShadow: '0 0 0 0 rgba(0, 0, 0, 0.05)',
});

const SearchInput = styled(OutlinedInput)({
  //width: '33.333%',
  width: '500px',

  height: '54px',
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
});

//TODO
const StudyAccordionContainer = styled(Accordion)({
  display: 'block',
  //display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2',
  background: corePalette.white,
  backdropFilter: 'blur(50px)',
});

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

const ExpandedContent = styled(AccordionDetails)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '38px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px',

  borderTop: `1px solid ${corePalette.grey50}`, //todo: fix
});

/*const StudyAccordionContainer = styled(Box)({
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: 8,
  marginBottom: '16px',
  overflow: 'hidden',
});*/

/*const StudyRow = styled(Box)<{ clickable?: boolean }>(({ clickable }) => ({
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
}));*/

const StudyIcon = styled(Box)({
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '16px',
  flexShrink: 0,
});

const StudyInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  flex: 1,
});

const StudyDetails = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

const PartialAccessContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
});

const PartialAccessBox = styled(Box)({
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  padding: '4px 8px',
  height: '24px',
  display: 'flex',
  alignItems: 'center',
});

const ActionButtons = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginLeft: 'auto',
});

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

const StickyFooter = styled(Box)<{ visible: boolean }>(({ visible }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  //backgroundColor: corePalette.white,
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: '20px 32px',
  display: visible ? 'flex' : 'none',
  alignItems: 'center',
  justifyContent: 'space-between',
  zIndex: 1000,
  //boxShadow: '0px -4px 16px rgba(0, 0, 0, 0.1)',
  minHeight: '80px',

  backgroundColor: 'rgba(255, 255, 255, 0.85)',
  boxShadow: '0 1px 24px 0 rgba(39, 57, 87, 0.08), 0 0 28px 0 rgba(39, 57, 87, 0.15)',
  backdropFilter: 'blur(0px)',
}));

const UpdatesContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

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

const FooterActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',

  //justify-content: flex-end;
  //flex-shrink: 0;
});

const StudyChip = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 8px',
  backgroundColor: corePalette.grey30,
  borderRadius: '4px',
  border: `1px solid ${corePalette.grey50}`,
});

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

const EmptyStateContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '48px 24px',
  textAlign: 'center',
});

const DataPermissionPage = (): JSX.Element => {
  const [modifiedStudies, setModifiedStudies] = useState<Set<string>>(new Set());
  const [studyChanges, setStudyChanges] = useState<Map<string, StudyChangeData>>(new Map());
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [studies, setStudies] = useState<Study[]>([]);
  const { id } = useParams();
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(null);
  const [pendingToggle, setPendingToggle] = useState<Map<string, boolean>>(new Map());
  const [pendingAccessLevels, setPendingAccessLevels] = useState<Map<string, string>>(new Map());
  const [searchValue, setSearchValue] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toggledSamplesMap, setToggledSamplesMap] = useState<Map<string, Set<string>>>(new Map());
  const [originalSamplesMap, setOriginalSamplesMap] = useState<Map<string, Set<string>>>(new Map());

  const MAX_UPDATES_CHIPS = 5;

  const orderedStudies = useMemo(
    () =>
      Array.from(modifiedStudies)
        .map((id) => studies.find((s) => s.id === id)?.name)
        .filter((name): name is string => Boolean(name)),
    [modifiedStudies, studies],
  );

  const visibleStudies = orderedStudies.slice(0, MAX_UPDATES_CHIPS);
  const hiddenCount = Math.max(0, orderedStudies.length - visibleStudies.length);

  // Check if a study has samples that match the search term
  const studyHasMatchingSamples = (study: Study, searchTerm: string): boolean => {
    if (!searchTerm.trim()) return true;

    const samples = study.sampleLists?.[0]?.samples || [];
    return samples.some((sample: Sample) =>
      sample.id.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  };

  // Filter studies based on search input
  const filteredStudies = useMemo(() => {
    if (!searchValue.trim()) return studies;
    return studies.filter((study) => studyHasMatchingSamples(study, searchValue));
  }, [studies, searchValue]);

  // Get access display for a study
  const getAccessDisplay = (
    studyId: string,
    baseAccessLevel: string,
    _fallbackSampleCount: string,
    totalSamples: string,
  ) => {
    const selectedIds = toggledSamplesMap.get(studyId);
    const sampleCount = selectedIds ? selectedIds.size.toString() : '0';

    const displayAccessLevel =
      sampleCount === '0'
        ? 'NO ACCESS'
        : sampleCount === totalSamples
          ? 'FULL ACCESS'
          : 'PARTIAL ACCESS';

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
    if (displayAccessLevel === 'FULL ACCESS') {
      return (
        <CustomChip
          label={displayAccessLevel}
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight="bold"
          size="small"
        />
      );
    }
    return (
      <CustomChip
        label={displayAccessLevel}
        colour={corePalette.red200}
        backgroundColour={corePalette.red10}
        fontWeight="bold"
        size="small"
      />
    );
  };

  // Fetch all studies, including those the user doesn't have access to
  useEffect(() => {
    async function fetchStudies() {
      const userId = id ?? 'your-default-user-id';
      const data = await usersClient.getRolesStudiesSamples(userId);
      const studiesList: Study[] = [];
      const toggledMap = new Map();
      const originalMap = new Map();
      // Use a Set to track study IDs that have already been processed
      const processedStudyIds = new Set<string>();

      data.forEach((role: Role) => {
        role.studies.forEach((study) => {
          // Only process the study if we haven't seen its ID before
          if (!processedStudyIds.has(study.studyId)) {
            // Add the ID to our set to mark it as processed
            processedStudyIds.add(study.studyId);

            const rawSamples = study.sampleLists?.[0]?.samples ?? [];
            const sampleIds = rawSamples.map((s: Sample) => s.id);
            const selectedSet = new Set<string>();

            rawSamples.forEach((s: Sample) => {
              if (s.selected === true) {
                selectedSet.add(s.id);
              }
            });

            toggledMap.set(study.studyId, selectedSet);
            originalMap.set(study.studyId, new Set(selectedSet));

            studiesList.push({
              id: study.studyId,
              name: study.studyName,
              accessLevel: 'NO ACCESS',
              sampleCount: selectedSet.size.toString(),
              totalSamples: sampleIds.length.toString(),
              firstSampleId: sampleIds[0] ?? '',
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
  }, [id, refreshTrigger]);

  // Updates the access level display when toggled samples change
  const handleUpdateSampleAccess = (studyId: string, giveFullAccess: boolean) => {
    const study = studies.find((s) => s.id === studyId);
    if (!study) return;

    // Toggle checkboxes for dropdown
    setPendingToggle((prev) => {
      const newMap = new Map(prev);
      newMap.set(studyId, giveFullAccess);
      return newMap;
    });

    // Update the label override
    setPendingAccessLevels((prev) => {
      const newMap = new Map(prev);
      newMap.set(studyId, giveFullAccess ? 'FULL ACCESS' : 'NO ACCESS');
      return newMap;
    });

    // Update toggled sample map
    setToggledSamplesMap((prev) => {
      const newMap = new Map(prev);
      const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
      const sampleSet = new Set<string>();
      if (giveFullAccess) {
        sampleIds.forEach((id) => sampleSet.add(id));
        newMap.set(studyId, sampleSet);
      } else {
        newMap.set(studyId, new Set()); // No access = empty set
      }
      return newMap;
    });

    // Mark study as modified
    setModifiedStudies((prev) => {
      const newSet = new Set(prev);
      newSet.add(studyId);
      return newSet;
    });

    // Track changes for modal using original state for comparison
    const originalSelectedSet = originalSamplesMap.get(studyId) || new Set();
    const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
    const oldCount = originalSelectedSet.size;
    const newCount = giveFullAccess ? sampleIds.length : 0;

    const addedSamples = giveFullAccess
      ? sampleIds.filter((id) => !originalSelectedSet.has(id))
      : [];
    const removedSamples = giveFullAccess ? [] : Array.from(originalSelectedSet);

    setStudyChanges((prev) => {
      const newMap = new Map(prev);
      newMap.set(studyId, {
        oldCount,
        newCount,
        addedSamples,
        removedSamples,
      });
      return newMap;
    });
  };

  // Reverts a single study's sample access to its original state
  const handleResetStudy = (studyId: string) => {
    const originalSet = originalSamplesMap.get(studyId) || new Set();

    // Reset the toggled map for the UI labels
    setToggledSamplesMap((prev) => {
      const newMap = new Map(prev);
      newMap.set(studyId, new Set(originalSet));
      return newMap;
    });

    // Force the dropdown to update by rebuilding the studies state
    setStudies((prevStudies) =>
      prevStudies.map((study) => {
        if (study.id === studyId) {
          // Create a new study object with a new sample list
          const newSampleLists = study.sampleLists.map((list) => ({
            ...list,
            samples: list.samples.map((sample) => ({
              ...sample,
              selected: originalSet.has(sample.id),
            })),
          }));
          return { ...study, sampleLists: newSampleLists };
        }
        return study;
      }),
    );

    // Clear pending changes for this study
    setPendingToggle((prev) => {
      const newMap = new Map(prev);
      newMap.delete(studyId);
      return newMap;
    });
    setPendingAccessLevels((prev) => {
      const newMap = new Map(prev);
      newMap.delete(studyId);
      return newMap;
    });
    setStudyChanges((prev) => {
      const newMap = new Map(prev);
      newMap.delete(studyId);
      return newMap;
    });
    setModifiedStudies((prev) => {
      const newSet = new Set(prev);
      newSet.delete(studyId);
      return newSet;
    });
  };

  // Toggles the dropdown for a study
  /*const toggleDropdown = (studyId: string) => {
    setExpandedStudyId((prev) => (prev === studyId ? null : studyId));
  };*/

  // Renders 'Give Full Access', 'Revoke Access', and 'Reset' buttons for each study
  // Buttons are disabled based on current access state
  const getActionButtons = (
    accessLevel: string,
    studyId: string,
    sampleId: string,
    hasChanges: boolean,
  ) => {
    const allSampleIds =
      studies.find((s) => s.id === studyId)?.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ??
      [];
    const selectedSampleIds = toggledSamplesMap.get(studyId) || new Set();
    const hasFullAccess =
      selectedSampleIds.size === allSampleIds.length &&
      allSampleIds.every((id) => selectedSampleIds.has(id));
    const selectedIds = toggledSamplesMap.get(studyId) || new Set();
    const hasNoAccess = selectedIds.size === 0;

    return (
      <ActionButtons onClick={(e) => e.stopPropagation()}>
        {hasChanges && (
          <>
            <CustomButton
              variant="text"
              size="small"
              label="Reset"
              onClick={() => handleResetStudy(studyId)}
              startIcon={<RotateCcw size={16} />}
              sx={{
                color: corePalette.grey100,
                '&:hover': {
                  backgroundColor: corePalette.grey30,
                },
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
          onClick={() => handleUpdateSampleAccess(studyId, true)}
        />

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
          onClick={() => handleUpdateSampleAccess(studyId, false)}
        />
      </ActionButtons>
    );
  };

  // Updates internal maps when sample selections change via dropdown. Used to track pending state vs original
  const handleAccessChange = (
    studyId: string,
    hasChanges: boolean,
    changeData?: StudyChangeData,
  ) => {
    setModifiedStudies((prev) => {
      const newSet = new Set(prev);
      if (hasChanges) {
        newSet.add(studyId);
      } else {
        newSet.delete(studyId);
      }
      return newSet;
    });

    setStudyChanges((prev) => {
      const newMap = new Map(prev);
      if (hasChanges && changeData) {
        newMap.set(studyId, changeData);
      } else {
        newMap.delete(studyId);
      }
      return newMap;
    });
  };

  // Reverts all sample access changes across all studies
  const handleResetAllChanges = () => {
    // Reset the main selection map
    setToggledSamplesMap(new Map(originalSamplesMap));

    // Force all dropdowns to update by rebuilding the entire studies state
    setStudies((prevStudies) =>
      prevStudies.map((study) => {
        const originalSet = originalSamplesMap.get(study.id) || new Set();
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

    // Clear all pending change states
    setModifiedStudies(new Set());
    setStudyChanges(new Map());
    setPendingToggle(new Map());
    setPendingAccessLevels(new Map());
  };

  // Triggers confirmation modal for updating access
  const handleUpdateAccess = () => {
    setShowConfirmModal(true);
  };

  // Sends access updates requests to backend, then resets state
  const handleConfirmAccess = async () => {
    const userId = id ?? 'your-default-user-id';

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

    // Update the toggled samples map based on changes
    setToggledSamplesMap((prev) => {
      const newMap = new Map(prev);
      studies.forEach((study) => {
        const change = studyChanges.get(study.id);
        if (change) {
          const updatedSet = new Set<string>();
          const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
          if (change.newCount === 0) {
            newMap.set(study.id, new Set()); // No access
          } else if (change.newCount === sampleIds.length) {
            sampleIds.forEach((id) => updatedSet.add(id)); // Full access
            newMap.set(study.id, updatedSet);
          } else {
            // Partial access - use addedSamples to rebuild set
            change.addedSamples.forEach((id) => updatedSet.add(id));
            newMap.set(study.id, updatedSet);
          }
        }
      });
      return newMap;
    });

    // Update the original samples map to reflect the new state
    setOriginalSamplesMap((prev) => {
      const newMap = new Map(prev);
      studies.forEach((study) => {
        const change = studyChanges.get(study.id);
        if (change) {
          const updatedSet = new Set<string>();
          const sampleIds = study.sampleLists?.[0]?.samples?.map((s: Sample) => s.id) ?? [];
          if (change.newCount === 0) {
            newMap.set(study.id, new Set()); // No access
          } else if (change.newCount === sampleIds.length) {
            sampleIds.forEach((id) => updatedSet.add(id));
            newMap.set(study.id, updatedSet); // Full access
          } else {
            change.addedSamples.forEach((id) => updatedSet.add(id)); // Partial
            newMap.set(study.id, updatedSet);
          }
        }
      });
      return newMap;
    });

    // Clear all state after update
    setShowConfirmModal(false);
    setModifiedStudies(new Set());
    setStudyChanges(new Map());
    setPendingAccessLevels(new Map());
    setPendingToggle(new Map());
    setRefreshTrigger((prev) => prev + 1);
  };

  // Cancels the confirmation modal without making changes
  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
  };

  // Handles toggling of individual samples in the dropdown
  const handleSampleToggle = (studyId: string, sampleId: string, selected: boolean) => {
    setToggledSamplesMap((prev) => {
      const newMap = new Map(prev);
      const currentSet = new Set(prev.get(studyId) || []);

      if (selected) {
        currentSet.add(sampleId);
      } else {
        currentSet.delete(sampleId);
      }

      newMap.set(studyId, currentSet);

      // Track changes for modal using original samples for comparison
      const originalSamples = originalSamplesMap.get(studyId) || new Set();
      const originalSamplesArray = Array.from(originalSamples);
      const updatedSamples = Array.from(currentSet);

      const addedSamples = updatedSamples.filter((id) => !originalSamples.has(id));
      const removedSamples = originalSamplesArray.filter((id) => !currentSet.has(id));

      setStudyChanges((prev) => {
        const newMap = new Map(prev);

        // Only set changes if there are actual differences from original state
        if (addedSamples.length > 0 || removedSamples.length > 0) {
          newMap.set(studyId, {
            oldCount: originalSamples.size,
            newCount: updatedSamples.length,
            addedSamples,
            removedSamples,
          });
        } else {
          // Remove if there are no changes from original
          newMap.delete(studyId);
        }

        return newMap;
      });

      return newMap;
    });

    // Mark study as modified only if there are actual changes from original
    setModifiedStudies((prev) => {
      const newSet = new Set(prev);
      const originalSamples = originalSamplesMap.get(studyId) || new Set();
      const currentSet = new Set(toggledSamplesMap.get(studyId) || []);

      if (selected) {
        currentSet.add(sampleId);
      } else {
        currentSet.delete(sampleId);
      }

      // Check if current state differs from original
      const hasChanges =
        originalSamples.size !== currentSet.size ||
        !Array.from(originalSamples).every((id) => currentSet.has(id));

      if (hasChanges) {
        newSet.add(studyId);
      } else {
        newSet.delete(studyId);
      }

      return newSet;
    });
  };

  type StudyChangeModalData = {
    id: string;
    name: string;
    icon: string;
    oldCount: number;
    newCount: number;
    addedSamples: string[];
    removedSamples: string[];
  };

  // Converts study changes into a format suitable for the modal
  const getStudyChangesForModal = (): StudyChangeModalData[] => {
    const changes: StudyChangeModalData[] = [];

    for (const [studyId, changeData] of studyChanges.entries()) {
      const study = studies.find((s) => s.id === studyId);
      if (study) {
        changes.push({
          id: studyId.toLowerCase(),
          name: study.name,
          icon: logoMiniSrc,
          oldCount: changeData.oldCount,
          newCount: changeData.newCount,
          addedSamples: changeData.addedSamples,
          removedSamples: changeData.removedSamples,
        });
      }
    }

    return changes;
  };

  return (
    <>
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

        {filteredStudies.length === 0 && searchValue.trim() ? (
          <EmptyStateContainer>
            <CustomTypography
              variant="bodyRegular"
              fontWeight="medium"
              sx={{ color: corePalette.grey100, marginBottom: '8px' }}
            >
              No studies found
            </CustomTypography>
            <CustomTypography variant="bodySmall" sx={{ color: corePalette.grey100 }}>
              No studies contain samples matching '{searchValue}'
            </CustomTypography>
          </EmptyStateContainer>
        ) : (
          filteredStudies.map((study) => {
            const hasChanges = modifiedStudies.has(study.id);
            const pendingLevel = pendingAccessLevels.get(study.id);

            return (
              <StudyAccordionContainer
                key={study.id}
                expanded={expandedStudyId === study.id}
                onChange={() => setExpandedStudyId((prev) => (prev === study.id ? null : study.id))}
              >
                <StudyRow expandIcon={<ChevronDown color={corePalette.offBlack200} size={20} />}>
                  <StudyIcon>
                    <IconContainer>
                      <Box
                        component="img"
                        src={logoMiniSrc}
                        alt="Study icon"
                        sx={{ width: 20, height: 20 }} //todo: check remove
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

                    <StudyDetails>
                      {getAccessDisplay(
                        study.id,
                        pendingLevel ?? study.accessLevel,
                        study.sampleCount || '0',
                        study.totalSamples || '0',
                      )}
                    </StudyDetails>
                  </StudyInfo>

                  {getActionButtons(
                    study.accessLevel,
                    study.id,
                    study.firstSampleId ?? '',
                    hasChanges,
                  )}
                </StudyRow>

                <ExpandedContent>
                  <StudySampleDropdown
                    studyId={study.id}
                    studyName={study.name}
                    accessLevel={study.accessLevel}
                    sampleCount={study.sampleCount || '0'}
                    totalSamples={study.totalSamples || '0'}
                    iconSrc={logoMiniSrc}
                    onAccessChange={handleAccessChange}
                    onSampleToggle={handleSampleToggle}
                    samples={study.sampleLists?.[0]?.samples ?? []}
                    pendingToggle={pendingToggle.get(study.id)}
                    clearPendingToggle={() => {
                      setPendingToggle((prev) => {
                        const newMap = new Map(prev);
                        newMap.delete(study.id);
                        return newMap;
                      });
                    }}
                    searchValue={searchValue}
                  />
                </ExpandedContent>
              </StudyAccordionContainer>
            );
          })
        )}
      </PageContainer>

      <StickyFooter visible={modifiedStudies.size > 0}>
        <UpdatesContainer>
          <CustomTypography
            variant="bodyRegular"
            fontWeight="medium"
            sx={{ color: corePalette.offBlack100 }}
          >
            Updates made to:
          </CustomTypography>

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
                  variant="bodySmall"
                  fontWeight="medium"
                  sx={{ color: corePalette.offBlack100 }}
                >
                  {name}
                </CustomTypography>
              </StudyChip>
            ))}

            {hiddenCount > 0 && (
              <GroupChipsTooltip
                titleText="STUDIES"
                groups={orderedStudies}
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
                '&:hover': {
                  backgroundColor: corePalette.grey50,
                },
              }}
            />
          )}
          <CustomButton
            variant="bold"
            size="medium"
            label="Update access"
            onClick={handleUpdateAccess}
          />
        </FooterActions>
      </StickyFooter>

      <ConfirmAccessModal
        open={showConfirmModal}
        onClose={handleCancelConfirm}
        onConfirm={handleConfirmAccess}
        studyChanges={getStudyChangesForModal()}
      />
    </>
  );
};

export default DataPermissionPage;
