import { Box, styled, IconButton, Collapse, FormControlLabel, Checkbox } from '@mui/material';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { useState } from 'react';
import { corePalette, significanceColours } from '../../../Themes/colours';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { useEffect } from 'react';
import { usersClient } from '../apiClients';
import { useParams } from 'react-router-dom';

import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface ApplicationsScopesDropdownProps {
  icon: string;
  name: string;
  roles: string[];
  idx: number;
}

const ApplicationWrapper = styled(Accordion)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '12px',
  border: '1px solid #CED8E2',
  //background: 'rgba(255, 255, 255, 0.70)',
  backdropFilter: 'blur(50px)',

  //width: '100%',
  /*'& .MuiAccordionSummary-content': {
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },*/
});

const ApplicationHeader = styled(AccordionSummary)({
  display: 'flex',
  padding: '16px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  borderRadius: '8px 8px 0px 0px',

  '& .MuiAccordionSummary-content': {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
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
  background: corePalette.offBlack100
});

const NameText = styled(CustomTypography)({
  color: corePalette.offBlack100,
  fontSize: '20px',
  fontStyle: 'normal',
  fontWeight: 500,
  letterSpacing: '0.2px',
});

const ChipsRow = styled(Box)({
  display: 'flex',
  gap: '8px',
});

const DropdownWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const ArrowContainer = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '48px',
});

const StyledAccordionDetails = styled(AccordionDetails)({
  display: 'flex',
  padding: '16px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '38px',
  alignSelf: 'stretch',
  borderRadius: '0px 0px 8px 8px',
});

const RoleScope = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '16px',
  flex: '1 0 0',
});

export default function ApplicationsScopesDropdown({ icon, name, roles, idx } : ApplicationsScopesDropdownProps) {
  const [expanded, setExpanded] = useState(false);
  const [expandedScopes, setExpandedScopes] = useState(false);
  //const [scopes, setScopes] = useState<string[]>([]);
  const [scopes, setScopes] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { id: userId } = useParams();

  useEffect(() => {
    if (expanded && userId) {
      setLoading(true);
      setError(null);
      usersClient
        .getUserAppRoleScopes(userId)
        .then((data) => {
          setScopes(data || []);
          setLoading(false);
        })
        .catch((err) => {
          setError('Failed to load scopes');
          setLoading(false);
        });
    }
  }, [expanded, userId]);

  console.log(scopes);
  const filteredScopes = scopes.filter((s: any) => s.applicationName === name);
  //const [curationOpen, setCurationOpen] = useState(false);
  //const [clinicalOpen, setClinicalOpen] = useState(false);
  //const [reportOpen, setReportOpen] = useState(false);
  //const [evidenceOpen, setEvidenceOpen] = useState(false);
  //const [fileOpen, setFileOpen] = useState(false);
  //const [commonOpen, setCommonOpen] = useState(false);

  /*const [scopes, setScopes] = useState(
    curationScopes.map((scope) => ({ id: scope, checked: false }))
  );

  const selectedCount = scopes.filter(scope => scope.checked).length;
  const totalCount = scopes.length;

  const handleScopeToggle = (index: number) => {
  setScopes((prev) =>
    prev.map((scope, i) =>
      i === index ? { ...scope, checked: !scope.checked } : scope
      )
    );
  };*/

  return (
    <ApplicationWrapper expanded={expanded} onChange={() => setExpanded(!expanded)}>
      <ApplicationHeader>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px'}}>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px'}}>
            <IconWrapper>
              <Box component="img" src={icon} alt={`${name} logo`} />
            </IconWrapper>
            <NameText>{name}</NameText>
          </Box>

          <ChipsRow>
            {roles.map((role) => (
              <CustomChip
                key={role}
                label={
                  <CustomTypography
                    sx={{
                      color: role === 'No Access' ? corePalette.red300 : corePalette.grey200,
                      fontSize: '12px',
                      fontStyle: 'normal',
                      fontWeight: 700,
                      lineHeight: '130%',
                      letterSpacing: '0.24px',
                      textTransform: 'uppercase',
                      fontFeatureSettings: "'liga' off, 'clig' off",
                    }}
                  >
                    {role}
                  </CustomTypography>
                }
                sx={{
                  padding: '4px 6px',
                  gap: '8px',
                  background:
                    role === 'No Access'
                      ? corePalette.red10
                      : corePalette.grey30,
                }}
              />
            ))}
          </ChipsRow>
        </Box>

        <DropdownWrapper>
          <ArrowContainer>
            <ChevronDown color={corePalette.offBlack200} size={20} style={{ flexShrink: 0, transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </ArrowContainer>
        </DropdownWrapper>

      </ApplicationHeader>

      <StyledAccordionDetails>
          <RoleScope>
  
            <Box sx={{alignSelf: 'stretch'}}> 
              <CustomTypography
                sx={{
                  fontSize: '20px',
                  fontWeight: 500,
                  letterSpacing: '0.2px',
                  display: 'flex',
                  gap: '4px',
                }}
              >
                <span style={{ color: corePalette.offBlack100 }}>Role scopes for</span>
                <span style={{ color: corePalette.green150 }}>{name}</span>
              </CustomTypography>
            </Box>

         {!loading && !error && (() => {
          const app = scopes.find((a: any) => a.appName === name);
          if (!app) {
            return <CustomTypography>No scopes found for this application.</CustomTypography>;
          }

          return (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {app.roles.map((roleObj: any) => (
                <Box key={roleObj.roleId} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {roleObj.scopes?.length > 0 ? (
                      roleObj.scopes.map((scope: any) => (
                        <CustomChip key={scope.scopeId} label={scope.scopeName} />
                      ))
                    ) : (
                      <CustomTypography>No scopes for this role.</CustomTypography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          );
        })()}

        </RoleScope>
      </StyledAccordionDetails>
    </ApplicationWrapper>
  );
}