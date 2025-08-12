import { Box, styled, FormControlLabel, Checkbox } from '@mui/material';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { chipColours, corePalette, significanceColours } from '../../../../Themes/colours';
import CustomTypography from '../../../Common/Typography';
import CustomChip from '../../../Common/Chip';
import CustomTooltip from '../../../Common/Tooltip';
import { usersClient, scopesClient } from '../../apiClients';
import { useParams } from 'react-router-dom';

interface ApplicationsScopesDropdownProps {
  icon: string;
  name: string;
  appId: string;
  roles: string[];
  idx: number;
  reloadTrigger?: number;
}

const ApplicationWrapper = styled(Accordion)({
  display: 'block',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '12px',
  border: `1px solid ${corePalette.grey50}`,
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
  borderTop: `1px solid ${corePalette.grey50}`,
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
  border: `1px solid ${corePalette.grey50}`,
  backdropFilter: 'blur(50px)',
});

const ScopeDropdown = styled(Accordion)({
  width: '100%',
  '&:last-of-type': { borderBottom: 'none' },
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
  gridTemplateColumns: 'repeat(4, 1fr)',
  alignItems: 'flex-start',
  alignContent: 'flex-start',
  alignSelf: 'stretch',
  flexWrap: 'wrap',
  background: corePalette.grey10,
  borderTop: `1px solid ${corePalette.grey50}`,
  padding: 0,
});

const ScopeItem = styled(Box)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
});

export default function ApplicationsScopesDropdown({
  icon,
  name,
  appId,
  reloadTrigger = 0,
}: ApplicationsScopesDropdownProps) {
  const [expanded, setExpanded] = useState(false);

  // roles for all apps and derived roles for app
  const [appsWithRoles, setAppsWithRoles] = useState<any[]>([]);
  const [userRoles, setUserRoles] = useState<string[] | null>(null);

  // user scope grants
  const [selectedScopes, setSelectedScopes] = useState<Record<string, boolean>>({});

  // all scopes for current app
  const [allAppScopes, setAllAppScopes] = useState<any[]>([]);

  const { id: userId } = useParams();

  // fetch roles for this user across apps and get roles for current app
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    usersClient.getUserAppRoleScopes(userId).then((data) => {
      if (cancelled) return;
      const arr = data || [];
      setAppsWithRoles(arr);
      const app = arr.find((a: any) => a.appId === appId || a.appName === name);
      setUserRoles(app ? app.roles.map((r: any) => r.roleName) : []);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, appId, name, reloadTrigger]);

  // fetch direct scope grants for user
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    usersClient.getUserScopeAccess(userId).then((data) => {
      if (cancelled) return;
      const initialSelected: Record<string, boolean> = {};
      (data || []).forEach((s: any) => {
        const sid = String(s.scopeId ?? s.scope_id ?? s.id);
        if (sid) initialSelected[sid] = true;
      });
      setSelectedScopes(initialSelected);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, reloadTrigger]);

  // load scopes when expanded
  useEffect(() => {
    if (!expanded) return;
    let cancelled = false;
    scopesClient.getAllScopes().then((data) => {
      if (cancelled) return;
      const filteredByApp = (data || []).filter((scope: any) => scope.applicationId === appId);
      setAllAppScopes(filteredByApp);
    });
    return () => {
      cancelled = true;
    };
  }, [expanded, appId, name]);

  const appForThis = useMemo(
    () =>
      appsWithRoles.find((a: any) => a.appId === appId) ??
      appsWithRoles.find((a: any) => a.appName === name),
    [appsWithRoles, appId, name],
  );

  // inherited scopes
  const rolesByScopeId = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const r of appForThis?.roles || []) {
      for (const s of r.scopes || []) {
        const sid = String(s.scopeId);
        if (!m.has(sid)) m.set(sid, []);
        m.get(sid)!.push(r.roleName);
      }
    }
    return m;
  }, [appForThis]);

  // flatten app scopes
  const allCombinedScopes = useMemo(
    () =>
      (allAppScopes || []).map((s: any) => ({
        scopeId: String(s.id),
        scopeName: s.name,
      })),
    [allAppScopes],
  );

  // group by category prefix
  const CATEGORY_KEYS = ['common', 'curation', 'clinical', 'report', 'evidence', 'file'] as const;

  const groupedScopes = useMemo(() => {
    const grouped: Record<(typeof CATEGORY_KEYS)[number], any[]> = {
      common: [],
      curation: [],
      clinical: [],
      report: [],
      evidence: [],
      file: [],
    };
    allCombinedScopes.forEach((scope) => {
      const prefix = (scope.scopeName || '').split('.')[0] as (typeof CATEGORY_KEYS)[number];
      if (CATEGORY_KEYS.includes(prefix)) grouped[prefix].push(scope);
    });
    return grouped;
  }, [allCombinedScopes]);

  // helpers for inherited and selected scopes
  const isScopeInherited = (scopeId: string) => rolesByScopeId.has(scopeId);
  const isScopeChecked = (scopeId: string) =>
    !!selectedScopes[scopeId] || isScopeInherited(scopeId);

  // toggle direct scope grant
  const handleToggleScope = async (scopeId: string, scopeName: string) => {
    if (!userId) return;
    if (isScopeInherited(scopeId)) return;
    const newAccess = !selectedScopes[scopeId];
    try {
      await usersClient.updateUserScopes(userId, scopeName, newAccess);
      setSelectedScopes((prev) => ({ ...prev, [scopeId]: newAccess }));
    } catch (err) {
      console.error('Failed to update user scope:', err);
    }
  };

  return (
    <ApplicationWrapper expanded={expanded} onChange={() => setExpanded((v) => !v)}>
      <ApplicationHeader expandIcon={<ChevronDown color={corePalette.offBlack200} size={20} />}>
        {/* App icon and name */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <IconWrapper>
              <Box component="img" src={icon} alt={`${name} logo`} />
            </IconWrapper>
            <CustomTypography
              variant="titleRegular"
              fontWeight="medium"
              letterSpacing="0.2px"
              tooltipText={name}
            >
              {name}
            </CustomTypography>
          </Box>

          {/* Role chips or NO ACCESS) */}
          <ChipsRow>
            {userRoles === null ? null : userRoles.length === 0 ? (
              <CustomChip
                backgroundColour={chipColours.chipRedBg}
                label={
                  <CustomTypography
                    variant="label"
                    fontWeight="bold"
                    color={chipColours.chipRedText}
                    letterSpacing="0.24px"
                  >
                    NO ACCESS
                  </CustomTypography>
                }
              />
            ) : (
              userRoles.map((role) => (
                <CustomChip
                  key={role}
                  backgroundColour={chipColours.chipGreyBg}
                  label={
                    <CustomTypography
                      variant="label"
                      fontWeight="bold"
                      color={chipColours.chipGreyText}
                      letterSpacing="0.24px"
                      textTransform="none"
                    >
                      {role}
                    </CustomTypography>
                  }
                />
              ))
            )}
          </ChipsRow>
        </Box>
      </ApplicationHeader>

      <StyledAccordionDetails>
        <RoleScope>
          <CustomTypography variant="titleRegular" fontWeight="medium" letterSpacing="0.2px">
            Role scopes for <span style={{ color: corePalette.green150 }}>{name}</span>
          </CustomTypography>

          {/* Category accordions */}
          <AllScopes>
            {(CATEGORY_KEYS as readonly string[]).map((category) => {
              const items = groupedScopes[category as (typeof CATEGORY_KEYS)[number]] || [];
              const selectedCount = items.filter((s) => isScopeChecked(s.scopeId)).length;
              const allSelected = items.length > 0 && items.every((s) => isScopeChecked(s.scopeId));

              return (
                <ScopeDropdown key={category}>
                  <ScopeHeader
                    expandIcon={<ChevronDown color={corePalette.offBlack100} size={20} />}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CustomTypography
                        variant="bodyRegular"
                        fontWeight="medium"
                        letterSpacing="0.32px"
                      >
                        {category.charAt(0).toUpperCase() + category.slice(1)} scopes
                      </CustomTypography>

                      {/* Chip that shows how many of this category are enabled */}
                      <CustomChip
                        label={`${selectedCount}/${items.length}`}
                        backgroundColour={
                          allSelected ? significanceColours.green0 : chipColours.chipGreyBg
                        }
                        colour={allSelected ? chipColours.chipGreenText : corePalette.offBlack200}
                        sx={{ borderRadius: '24px' }}
                      />
                    </Box>
                  </ScopeHeader>

                  {/* 4-col grid of scopes */}
                  <ScopeGrid>
                    {items.map((scope, index) => {
                      const isLastCol = (index + 1) % 4 === 0;
                      const isLastRow = index >= items.length - (items.length % 4 || 4);

                      const rolesContainingScope = rolesByScopeId.get(scope.scopeId) || [];
                      const inherited = rolesContainingScope.length > 0;
                      const checked = isScopeChecked(scope.scopeId);

                      const checkboxEl = (
                        <Checkbox
                          checked={checked}
                          disabled={inherited}
                          onChange={() => handleToggleScope(scope.scopeId, scope.scopeName)}
                          sx={{
                            '&.Mui-disabled.Mui-checked': {
                              opacity: 0.5,
                              color: corePalette.green150,
                            },
                            '&.Mui-disabled': { cursor: 'not-allowed' },
                          }}
                        />
                      );

                      const controlWithTooltip =
                        inherited && checked ? (
                          <CustomTooltip
                            title={
                              rolesContainingScope.length
                                ? `This scope is inherited from ${[...new Set(rolesContainingScope)].join(', ')} and cannot be modified`
                                : 'This scope is inherited and cannot be modified'
                            }
                            placement="top"
                            arrow
                          >
                            <span style={{ display: 'inline-flex', cursor: 'default' }}>
                              {checkboxEl}
                            </span>
                          </CustomTooltip>
                        ) : (
                          checkboxEl
                        );

                      return (
                        <ScopeItem
                          key={scope.scopeId}
                          sx={{
                            borderRight: isLastCol ? 'none' : `1px solid ${corePalette.grey50}`,
                            borderBottom: isLastRow ? 'none' : `1px solid ${corePalette.grey50}`,
                          }}
                        >
                          <FormControlLabel
                            control={controlWithTooltip}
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
                            sx={{ gap: '12px' }}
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
