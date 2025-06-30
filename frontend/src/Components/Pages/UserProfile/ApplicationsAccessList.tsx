import { Box, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { ChevronDown } from 'lucide-react';

import ProfileContentWrapper from "./ProfileContentWrapper";
import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';

export interface AppAccess {
  icon: string;
  name: string;
  roles: string[];
}

export interface ApplicationsAccessListProps {
  apps: AppAccess[];
}

const ListWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
});

const IconWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '8px',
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
  marginLeft: 'auto'
});

const userGroups = ['ADMIN', 'CURATOR', 'MTB CHAIR'];

export default function ApplicationsAccessList({ apps }) {
  return (
    <ProfileContentWrapper>
      <UserGroupsSection
        groups={userGroups}
        onEdit={() => console.log('Edit groups clicked')}
      />

    <ListWrapper>
      {apps.map(({ icon, name, roles }, idx) => (
        <Row key={name}>
          <IconWrapper
            sx={idx === 0 ? { backgroundColor: corePalette.offBlack100} : undefined}
          >
            <Box
              component="img"
              src={icon}
              alt={`${name} logo`}
              sx={{ width: idx === 1 ? 32 : 20,
                    height: idx === 1 ? 32 : 20, }} 
                    // temporary fix as the logo_mini.svg seems too big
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
            <ChevronDown size={20} strokeWidth={2} />
          </DropdownWrapper>
        </Row>
      ))}
    </ListWrapper>

    </ProfileContentWrapper>
  );
}