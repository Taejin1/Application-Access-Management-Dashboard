import { Box, styled, IconButton, Collapse, FormControlLabel, Checkbox } from '@mui/material';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { useState } from 'react';
import { chipColours, corePalette, significanceColours } from '../../../../Themes/colours';
import CustomTypography from '../../../Common/Typography';
import CustomChip from '../../../Common/Chip';
import { useEffect } from 'react';
import { usersClient } from '../../apiClients';
import { useParams } from 'react-router-dom';
import { scopesClient } from '../../apiClients';

import { Accordion, AccordionSummary, AccordionDetails, Typography, Divider } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface ApplicationsScopesDropdownProps {
  icon: string;
  name: string;
  appId: string; // new
  roles: string[];
  idx: number;
  reloadTrigger?: number;
}

const ApplicationWrapper = styled(Accordion)({
  //display: 'flex',
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '12px',
  border: '1px solid #CED8E2',
  background: corePalette.white,
  backdropFilter: 'blur(50px)',
});

const ApplicationHeader = styled(AccordionSummary)({
  display: 'flex',
  padding: '16px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  borderRadius: '8px 8px 0px 0px',

  '& .MuiAccordionSummary-expandIconWrapper': {
    order: 0,
    marginLeft: 'auto',
    marginRight: 0,
  },
});

const IconWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  padding: '3.2px 0px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '6.4px',
  background: corePalette.offBlack100,
});

const ChipsRow = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const StyledAccordionDetails = styled(AccordionDetails)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '38px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px',

  borderTop: `1px solid ${corePalette.grey50}`, //todo: fix
});

const RoleScope = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  alignSelf: 'stretch',

  flexDirection: 'column',
  gap: '16px',
});

const AllScopes = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2', // todo
  //background: 'rgba(255, 255, 255, 0.50)',
  backdropFilter: 'blur(50px)',
});

const ScopeDropdown = styled(Accordion)({
  //borderBottom: '1px solid #CED8E2',
  width: '100%',
  '&:last-of-type': {
    borderBottom: 'none',
  },
});

const ScopeHeader = styled(AccordionSummary)({
  display: 'flex',
  padding: '8px 12px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',

  '& .MuiAccordionSummary-expandIconWrapper': {
    order: 0,
    marginLeft: 'auto',
    marginRight: 0,
  },
});

const ScopeGrid = styled(AccordionDetails)({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)', //todo fix to be responsive

  alignItems: 'flex-start',
  alignContent: 'flex-start',
  alignSelf: 'stretch',
  flexWrap: 'wrap',
  background: corePalette.grey10,

  borderTop: '1px solid #CED8E2',
  padding: '0px',
});

const ScopeItem = styled(Box)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  //gap: '12px',
});

export default function ApplicationsScopesDropdown({
  icon,
  name,
  appId,
  roles,
  idx,
  reloadTrigger = 0, // Add default value
}: ApplicationsScopesDropdownProps) {
  const [expanded, setExpanded] = useState(false);
  const [scopes, setScopes] = useState<any[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedScopes, setSelectedScopes] = useState<Record<string, boolean>>({});
  const [allAppScopes, setAllAppScopes] = useState<any[]>([]);

  // gets ALL scopes
  useEffect(() => {
    if (expanded) {
      scopesClient.getAllScopes().then((data) => {
        console.log('[AllAppScopes]', data);
        const filteredByApp = data.filter((scope) => scope.applicationId === appId);

        setAllAppScopes(filteredByApp);
      });
    }
  }, [expanded, name]);

  const { id: userId } = useParams();

  // get scopes that are ticked and disabled for user
  useEffect(() => {
    if (userId) {
      setLoading(true);
      setError(null);
      usersClient
        .getUserAppRoleScopes(userId)
        .then((data) => {
          setScopes(data || []);

          // roles for this specific application
          const app = data?.find((a: any) => a.appName === name);
          if (app) {
            const roleNames = app.roles.map((role: any) => role.roleName);
            setUserRoles(roleNames);
          } else {
            setUserRoles([]);
          }

          setLoading(false);
        })
        .catch((err) => {
          setError('Failed to load scopes');
          setLoading(false);
        });
    }
  }, [expanded, userId, name, reloadTrigger]);

  useEffect(() => {
    if (userId) {
      usersClient.getUserScopeAccess(userId).then((data) => {
        // record is like key value pair
        const initialSelected: Record<string, boolean> = {};
        (data || []).forEach((scope: any) => {
          initialSelected[scope.scope_id] = true;
        });
        setSelectedScopes(initialSelected);
      });
    }
  }, [userId, reloadTrigger]);

  const CATEGORY_KEYS = ['common', 'curation', 'clinical', 'report', 'evidence', 'file'];

  //group each scope by category
  function groupScopesByCategory(scopes: any[]) {
    const grouped: { [key: string]: any[] } = {
      common: [],
      curation: [],
      clinical: [],
      report: [],
      evidence: [],
      file: [],
    };

    scopes.forEach((scope) => {
      const prefix = scope.scopeName.split('.')[0];
      if (CATEGORY_KEYS.includes(prefix)) {
        grouped[prefix].push(scope);
      }
    });

    return grouped;
  }

  //get all scopes from current application
  const app = scopes.find((a: any) => a.appName === name);

  const roleScopes = app?.roles.flatMap((r: any) => r.scopes) || [];

  // check for duplicated scopes
  const deduplicatedUserRoleScopes = Array.from(
    new Map(roleScopes.map((s) => [s.scopeId, s])).values(),
  );
  const allCombinedScopes = allAppScopes.map((s) => ({
    scopeId: s.id,
    scopeName: s.name,
  }));

  const groupedScopes = groupScopesByCategory(allCombinedScopes);

  const handleToggleScope = async (scopeId: string, scopeName: string) => {
    if (!userId) return;
    const newAccess = !selectedScopes[scopeId];
    try {
      await usersClient.updateUserScopes(userId, scopeName, newAccess);
      setSelectedScopes((prev) => ({
        ...prev,
        [scopeId]: newAccess,
      }));
    } catch (error) {
      console.error('Failed to update user scope:', error);
    }
  };

  return (
    <ApplicationWrapper expanded={expanded} onChange={() => setExpanded(!expanded)}>
      <ApplicationHeader expandIcon={<ChevronDown color={corePalette.offBlack200} size={20} />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <IconWrapper>
              <Box component="img" src={icon} alt={`${name} logo`} />
            </IconWrapper>
            <CustomTypography variant="titleRegular" fontWeight="medium" letterSpacing="0.2px">
              {name}
            </CustomTypography>
          </Box>

          <ChipsRow>
            {userRoles.map((role) => (
              <CustomChip
                key={role}
                backgroundColour={
                  role === 'NO ACCESS' ? chipColours.chipRedBg : chipColours.chipGreyBg
                }
                label={
                  <CustomTypography
                    variant="label"
                    fontWeight="bold"
                    color={
                      role === 'NO ACCESS' ? chipColours.chipRedText : chipColours.chipGreyText
                    }
                    letterSpacing="0.24px"
                  >
                    {role}
                  </CustomTypography>
                }
              />
            ))}
          </ChipsRow>
        </Box>
      </ApplicationHeader>

      <StyledAccordionDetails>
        <RoleScope>
          <CustomTypography variant="titleRegular" fontWeight="medium" letterSpacing="0.2px">
            Role scopes for <span style={{ color: corePalette.green150 }}>{name}</span>
          </CustomTypography>

          <AllScopes>
            {CATEGORY_KEYS.map((category) => {
              const items = groupedScopes[category] || [];
              return (
                <ScopeDropdown key={category}>
                  <ScopeHeader
                    expandIcon={<ChevronDown color={corePalette.offBlack200} size={20} />}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CustomTypography
                        variant="bodyRegular"
                        fontWeight="medium"
                        letterSpacing="0.32px"
                      >
                        {category.charAt(0).toUpperCase() + category.slice(1)} scopes
                      </CustomTypography>

                      <CustomChip
                        label={`${items.filter((scope) => selectedScopes[scope.scopeId]).length}/${items.length}`}
                        backgroundColour={
                          items.length > 0 && items.every((scope) => selectedScopes[scope.scopeId])
                            ? significanceColours.green0
                            : chipColours.chipGreyBg
                        }
                        colour={
                          items.length > 0 && items.every((scope) => selectedScopes[scope.scopeId])
                            ? chipColours.chipGreenText
                            : corePalette.offBlack200
                        }
                        sx={{
                          borderRadius: '24px',
                          //todo //padding: '4px 8px'
                        }}
                      />
                    </Box>
                  </ScopeHeader>

                  <ScopeGrid>
                    {items.map((scope, index) => {
                      const isLastCol = (index + 1) % 4 === 0;
                      const isLastRow = index >= items.length - (items.length % 4 || 4);

                      const isInRoleScope = (
                        deduplicatedUserRoleScopes as { scopeId: string }[]
                      ).some((r) => r.scopeId === scope.scopeId);

                      return (
                        <ScopeItem
                          key={scope.scopeId}
                          sx={{
                            borderRight: isLastCol ? 'none' : '1px solid #CED8E2',
                            borderBottom: isLastRow ? 'none' : '1px solid #CED8E2',
                          }}
                        >
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={!!selectedScopes[scope.scopeId]}
                                disabled={isInRoleScope}
                                onChange={() => handleToggleScope(scope.scopeId, scope.scopeName)}
                                sx={{
                                  '&.Mui-disabled.Mui-checked': {
                                    opacity: 0.5,
                                    color: corePalette.green150,
                                  },
                                }}
                              />
                            }
                            label={
                              <CustomTypography
                                variant="bodySmall"
                                fontWeight="medium"
                                color="#1F313D"
                                letterSpacing="0.14px"
                              >
                                {scope.scopeName}
                              </CustomTypography>
                            }
                            labelPlacement="top"
                            sx={{
                              gap: '12px',
                            }}
                          />
                        </ScopeItem>
                      );
                    })}
                  </ScopeGrid>
                </ScopeDropdown>
              );
            })}
          </AllScopes>
        </RoleScope>
      </StyledAccordionDetails>
    </ApplicationWrapper>
  );
}
