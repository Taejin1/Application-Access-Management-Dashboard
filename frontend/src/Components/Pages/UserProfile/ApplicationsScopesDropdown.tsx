import { Box, styled, IconButton, Collapse } from '@mui/material';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { useState } from 'react';
import { corePalette } from '../../../Themes/colours';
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

const AppSectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
})

const SectionHeader = styled(Box)<{ expanded?: boolean }>(({ expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '20px 24px',
  cursor: 'pointer',
  borderBottom: expanded ? `1px solid ${corePalette.grey30}` : 'none',
}));

const Row = styled(Box)({
  /*display: 'flex',
  alignItems: 'center',
  padding: '16px',
  gap: '16px',
  width: '1856px',
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '16px',
  background: corePalette.white,
  cursor: 'pointer',*/

  display: 'flex',
  alignItems: 'center',
  padding: '16px',
  gap: '16px',
  cursor: 'pointer',
  borderRadius: '12px',
  border: `1px solid ${corePalette.grey50}`,
  background: corePalette.white,
  width: '100%',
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

const ScopesGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  gap: '16px',

  padding: '0 24px 24px 24px', //?
});

const ScopeRow = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 16px',
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '8px',
  
  //background: corePalette.white,
});

const CheckIcon = styled(Check)({
  color: corePalette.green150,
  width: '16px',
  height: '16px',
});

export default function ApplicationsScopesDropdown({ icon, name, roles, idx } : ApplicationsScopesDropdownProps) {
  const [expanded, setExpanded] = useState(false);
  const [curationOpen, setCurationOpen] = useState(false);
  const [clinicalOpen, setClinicalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [fileOpen, setFileOpen] = useState(false);
  const [commonOpen, setCommonOpen] = useState(false);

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
        {/* Curation scopes */}
        <SectionHeader expanded={curationOpen} onClick={() => setCurationOpen(!curationOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            Curation scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">15/15</CustomTypography>
            <IconButton size="small">
              {curationOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={curationOpen}>
          <ScopesGrid>
            {curationScopes.map((scope) => (
              <ScopeRow key={scope}>
                <CustomTypography variant="bodySmall">{scope}</CustomTypography>
                <CheckIcon />
              </ScopeRow>
            ))}
          </ScopesGrid>
        </Collapse>

        {/* Clinical scopes */}
        <SectionHeader expanded={clinicalOpen} onClick={() => setClinicalOpen(!clinicalOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            Clinical scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">0/6</CustomTypography>
            <IconButton size="small">
              {clinicalOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={clinicalOpen}>
          <ScopesGrid>
            <CustomTypography variant="bodySmall">No scopes yet</CustomTypography>
          </ScopesGrid>
        </Collapse>

        {/* Report scopes */}
        <SectionHeader expanded={reportOpen} onClick={() => setReportOpen(!reportOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            Report scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">0/15</CustomTypography>
            <IconButton size="small">
              {reportOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={reportOpen}>
          <ScopesGrid>
            <CustomTypography variant="bodySmall">No scopes yet</CustomTypography>
          </ScopesGrid>
        </Collapse>

        {/* Evidence scopes */}
        <SectionHeader expanded={evidenceOpen} onClick={() => setEvidenceOpen(!evidenceOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            Evidence scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">0/2</CustomTypography>
            <IconButton size="small">
              {evidenceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={evidenceOpen}>
          <ScopesGrid>
            <CustomTypography variant="bodySmall">No scopes yet</CustomTypography>
          </ScopesGrid>
        </Collapse>

        {/* File scopes */}
        <SectionHeader expanded={fileOpen} onClick={() => setFileOpen(!fileOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            File scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">0/1</CustomTypography>
            <IconButton size="small">
              {fileOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={fileOpen}>
          <ScopesGrid>
            <CustomTypography variant="bodySmall">No scopes yet</CustomTypography>
          </ScopesGrid>
        </Collapse>

        {/* Common scopes */}
        <SectionHeader expanded={commonOpen} onClick={() => setCommonOpen(!commonOpen)}>
          <CustomTypography variant="bodyRegular" fontWeight="medium">
            Common scopes
          </CustomTypography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomTypography variant="bodySmall">0/N</CustomTypography>
            <IconButton size="small">
              {commonOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </IconButton>
          </Box>
        </SectionHeader>
        <Collapse in={commonOpen}>
          <ScopesGrid>
            <CustomTypography variant="bodySmall">No scopes yet</CustomTypography>
          </ScopesGrid>
        </Collapse>
      </Collapse>
  
    </DropdownContainer>
  );
}