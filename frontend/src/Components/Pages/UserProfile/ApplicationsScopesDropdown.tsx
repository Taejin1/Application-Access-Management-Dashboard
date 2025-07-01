import { Box, styled, IconButton, Collapse, FormControlLabel, Checkbox } from '@mui/material';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { useState } from 'react';
import { corePalette, significanceColours } from '../../../Themes/colours';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';

interface ApplicationsScopesDropdownProps {
  icon: string;
  name: string;
  roles: string[];
  idx: number;
}

const curationScopes = [
  'common.sample.suggestion.write',
  'curation.sample.read',
  'curation.sample.write',
  'curation.sample.read',
  'curation.sample.assigned.write',
  'curation.sample.hts.write',
  'curation.evidence.write',
  'curation.gene.list.write',
  'curation.sample.download',
  'curation.sample.hts.download',
  'curation.sample.hts.write',
  'curation.evidence.write',
  'curation.gene.list.write',
  'curation.sample.download',
  'curation.sample.hts.download',
];

const DropdownContainer = styled(Box)({
  backgroundColor: corePalette.white,
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: 8,
  marginBottom: '16px',
});

const Row = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  padding: '16px',
  gap: '16px',
  width: '1856px',
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '16px',
  background: corePalette.white,
  cursor: 'pointer',
});

const IconWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '8px',
});

const NameText = styled(CustomTypography)({
  color: '#022034',
  fontFamily: 'Roboto',
  fontSize: '20px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '150%',
  letterSpacing: '0.2px',
});

const ChipsRow = styled(Box)({
  display: 'flex',
  gap: '8px',
});

const DropdownWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '48px',
  marginLeft: 'auto',
});

const ExpandedContent = styled(Box)({
  padding: '24px',
});

const AppSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
})

const SectionHeader = styled(Box)<{ expanded?: boolean }>(({ expanded }) => ({
  display: 'flex',
  padding: '12px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',

  borderBottom: `1px solid ${corePalette.grey50}`,
  cursor: 'pointer',
}));

const AllScopesWrapper = styled(Box) ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  alignSelf: 'stretch',
  borderRadius: '8px',
  border: '1px solid #CED8E2',
  background: 'rgba(255, 255, 255, 0.50)',
  backdropFilter: 'blur(50px)',
})

const CountBadge = styled(Box)({
  display: 'flex',
  height: '24px',
  padding: '4px 8px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '4px',
  borderRadius: '24px',
  background: significanceColours.green0,
});

export const CountBadgeNeutral = styled(Box)({
  display: 'flex',
  height: '24px',
  padding: '4px 8px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '4px',
  borderRadius: '24px',
  background: corePalette.grey30,
});

/*export const ScopeNameStyle = {
  color: corePalette.offBlack100,
  fontFamily: 'Roboto',
  fontSize: '16px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '150%',
  letterSpacing: '0.32px',
};

export const countBadgeTextStyle = {
  color: corePalette.offBlack100,
  fontFamily: 'Roboto',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: '150%',
};*/

/*const ScopesGrid = styled(Box)({
  display: 'flex',
  alignItems: 'flex-start',
  alignContent: 'flex-start',
  alignSelf: 'stretch',
  flexWrap: 'wrap',
  borderBottom: `1px solid #CED8E2`,
  background: corePalette.grey10,
});

const ScopeCell = styled(Box)({
  display: 'flex',
  width: '336px',
  height: '88px',
  padding: '16px',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '12px',
  borderRight: '1px solid #CED8E2',
  borderBottom: '1px solid #CED8E2',

  '&:nth-of-type(4n)': {
    borderRight: 'none',
  },
  '&:nth-last-of-type(-n+4)': {
    borderBottom: 'none',
  },
})*/

const ScopesGrid = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  //borderTop: '1px solid #CED8E2',
  //borderLeft: '1px solid #CED8E2',
  borderBottom: '1px solid #CED8E2',
})

// todo : implement responsiveness
const ScopeCell = styled(Box)({
  width: '25%',
  height: '88px',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '16px',
  borderRight: '1px solid #CED8E2',
  borderBottom: '1px solid #CED8E2',
  backgroundColor: corePalette.grey10, //todo: colour?
  '&:nth-of-type(4n)': {
    borderRight: 'none',
  },
  '&:nth-last-of-type(-n+4)': {
    borderBottom: 'none',
  },
})

const ScopeItem = styled(FormControlLabel)({
  margin: 0,
  width: '100%',
  '& .MuiFormControlLabel-label': {
    fontSize: '14px',
    flex: 1,
  },
})

export const CHECKBOX_ICONS = {
  icon: (
    <Box
      sx={{
        display: 'flex',
        width: '24px',
        height: '24px',
        padding: '3px',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
        aspectRatio: '1/1',
        border: `1px solid ${corePalette.grey50}`, //not in figma
        borderRadius: '4px', //not in figma
        backgroundColor: corePalette.white,
      }}
    />
  ),
  checkedIcon: (
    <Box
      sx={{
        display: 'flex',
        width: '24px',
        height: '24px',
        padding: '3px',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
        aspectRatio: '1/1',
        backgroundColor: corePalette.green150,
        borderRadius: '4px', //not in figma
        opacity: 0.5,
      }}
    >
      <Check size={16} color="#fff" />
    </Box>
  ),
};

export default function ApplicationsScopesDropdown({ icon, name, roles, idx } : ApplicationsScopesDropdownProps) {
  const [expanded, setExpanded] = useState(false);
  const [curationOpen, setCurationOpen] = useState(false);
  const [clinicalOpen, setClinicalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [fileOpen, setFileOpen] = useState(false);
  const [commonOpen, setCommonOpen] = useState(false);

  const [scopes, setScopes] = useState(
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
  };

  return (
    <DropdownContainer>
      <Row onClick={() => setExpanded(!expanded)}>
        <IconWrapper
          sx={idx === 0 ? { backgroundColor: corePalette.offBlack100 } : undefined}
        >
          <Box
            component="img"
            src={icon}
            alt={`${name} logo`}
            sx={{ width: idx === 1 ? 32 : 20, height: idx === 1 ? 32 : 20 }}
          />
        </IconWrapper>

        <NameText>{name}</NameText>

        <ChipsRow>
          {roles.map((role) => (
            <CustomChip
              key={role}
              label={role}
              colour={corePalette.grey200}
              backgroundColour={corePalette.grey30}
              fontWeight="bold"
              size="small"
            />
          ))}
        </ChipsRow>

        <DropdownWrapper>
          {expanded ? (
            <ChevronUp size={20} strokeWidth={2} />
          ) : (
            <ChevronDown size={20} strokeWidth={2} />
          )}
        </DropdownWrapper>
      </Row>

      <Collapse in={expanded}>
          <ExpandedContent>
            <AppSectionHeader>
              <CustomTypography
                sx={{
                  fontFamily: 'Roboto',
                  fontSize: '20px',
                  fontWeight: 500,
                  lineHeight: '150%',
                  letterSpacing: '0.2px',
                  display: 'flex',
                  gap: '4px',
                }}
              >
                <span style={{ color: corePalette.offBlack100 }}>Role scopes for</span>
                <span style={{ color: corePalette.green150 }}>{name}</span>
              </CustomTypography>
            </AppSectionHeader>

          <AllScopesWrapper>
            <SectionHeader expanded={curationOpen} onClick={() => setCurationOpen(!curationOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  Curation scopes
                </CustomTypography>

                <CountBadge>
                  <CustomTypography
                    sx={{
                      color: corePalette.green300,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  {selectedCount}/{totalCount}
                  </CustomTypography>
                </CountBadge>
              </Box>
            
              <IconButton size="small">
                {curationOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
          </SectionHeader>

        <Collapse in={curationOpen}>
          <ScopesGrid>
            {scopes.map((scope, index) => (
              <ScopeCell key={`${scope}-${index}`}>
                <ScopeItem
                  control={
                    <Checkbox
                      checked={scope.checked}
                      onChange={() => handleScopeToggle(index)}
                      {...CHECKBOX_ICONS}
                      sx={{
                        width: '18px',
                        height: '18px',
                        flexShrink: 0,
                        p: 0,
                      }}
                    />
                  }

              label={
                <CustomTypography
                  sx={{
                    color: '#1F313D',
                    textAlign: 'center',
                    fontFamily: 'Roboto',
                    fontSize: '14px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '140%',
                    letterSpacing: '0.14px',
                    alignSelf: 'stretch',
                  }}
                >
                  {scope.id}
                </CustomTypography>
              }
              labelPlacement="top"
            />
              </ScopeCell>
            ))}

              {/* PAD the last row to always fill */}
              {Array.from({
                length: (4 - (curationScopes.length % 4)) % 4,
              }).map((_, i) => (
                <ScopeCell
                  key={`placeholder-${i}`}
                  sx={{
                    background: 'transparent',
                    borderRight: '1px solid #CED8E2',
                    borderBottom: '1px solid #CED8E2',
                  }}
                />
              ))}
          </ScopesGrid>
        </Collapse>

        {/* TODO: Make functions for repeated code below*/}
        {/* Clinical scopes */}
        <SectionHeader expanded={clinicalOpen} onClick={() => setClinicalOpen(!clinicalOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  Clinical scopes
                </CustomTypography>

                <CountBadgeNeutral>
                  <CustomTypography
                    sx={{
                      color: corePalette.offBlack100,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  0/6
                  </CustomTypography>
                </CountBadgeNeutral>
              </Box>
            
              <IconButton size="small">
                {clinicalOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
        </SectionHeader>

        {/* Report scopes */}
        <SectionHeader expanded={reportOpen} onClick={() => setReportOpen(!reportOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  Report scopes
                </CustomTypography>

                <CountBadgeNeutral>
                  <CustomTypography
                    sx={{
                      color: corePalette.offBlack100,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  0/15
                  </CustomTypography>
                </CountBadgeNeutral>
              </Box>
            
              <IconButton size="small">
                {reportOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
        </SectionHeader>

        {/* Evidence scopes */}
        <SectionHeader expanded={evidenceOpen} onClick={() => setEvidenceOpen(!evidenceOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  Evidence scopes
                </CustomTypography>

                <CountBadgeNeutral>
                  <CustomTypography
                    sx={{
                      color: corePalette.offBlack100,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  0/2
                  </CustomTypography>
                </CountBadgeNeutral>
              </Box>
            
              <IconButton size="small">
                {evidenceOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
        </SectionHeader>

        {/* File scopes */}
        <SectionHeader expanded={fileOpen} onClick={() => setFileOpen(!fileOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  File scopes
                </CustomTypography>

                <CountBadgeNeutral>
                  <CustomTypography
                    sx={{
                      color: corePalette.offBlack100,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  0/1
                  </CustomTypography>
                </CountBadgeNeutral>
              </Box>
            
              <IconButton size="small">
                {fileOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
        </SectionHeader>

        {/* Common scopes */}
        <SectionHeader expanded={commonOpen} onClick={() => setCommonOpen(!commonOpen)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomTypography
                  sx={{
                    color: corePalette.offBlack100,
                    fontFamily: 'Roboto',
                    fontSize: '16px',
                    fontStyle: 'normal',
                    fontWeight: 500,
                    lineHeight: '150%',
                    letterSpacing: '0.32px',
                  }}
                >
                  Common scopes
                </CustomTypography>

                <CountBadgeNeutral>
                  <CustomTypography
                    sx={{
                      color: corePalette.offBlack100,
                      fontFamily: 'Roboto',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: '150%',
                    }}
                  >
                  0/N
                  </CustomTypography>
                </CountBadgeNeutral>
              </Box>
            
              <IconButton size="small">
                {curationOpen ? <ChevronUp size={20} strokeWidth={2} /> : <ChevronDown size={20} strokeWidth={2} />}
              </IconButton>
        </SectionHeader>

            </AllScopesWrapper>
          </ExpandedContent>
      </Collapse>
    </DropdownContainer>
  );
}