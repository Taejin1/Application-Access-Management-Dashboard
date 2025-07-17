import { AppBar, Box, Button, styled } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useUser } from '../../../../Contexts/UserContext'
import { CustomAvatar } from '../../../Common/Avatar'
import { corePalette } from '../../../../Themes/colours'
import BackButton from '../../../Icons/AllUsersBackButton.svg';
import CustomChip from '../../../Common/Chip'
import { chipColours } from '../../../../Themes/colours'
import CustomTypography from '../../../Common/Typography'
import CustomButton from '../../../Common/Button';
import { getInitials } from '../../../../Utils/Misc/strings';

import { 
  usersClient, 
} from '../../apiClients';

const HeaderWrapper = styled(AppBar)({
	display: 'flex',
  width: '100%',
	padding: '32px',
	flexDirection: 'column',
	alignItems: 'flex-start',
	gap: '16px',

  position: 'relative',
  backgroundColor: corePalette.grey10,
  boxShadow: 'none',
})

const UserInfoWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})

const NameEmailStatus = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
})

const getStatusChip = (status: string) => {
  if (status === 'ACTIVE') {
    return (
      <CustomChip
        label={status}
        colour={chipColours.chipGreenText}
        backgroundColour={chipColours.chipGreenBg}
        fontWeight='bold'
        size='small'
      />
    )
  }
  return (
    <CustomChip
      label={status}
      colour={corePalette.red200}
      backgroundColour={corePalette.red10}
      fontWeight='bold'
      size='small'
    />
  )
}

export default function UserProfileHeader(): JSX.Element {
    const navigate = useNavigate();
    const { id } = useParams();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      async function fetchUser() {
        try {
          // Use userId from params if available, else fallback to a default/test id
          const userId = id ?? '159803e-ce66-46aa-ac6a-a5a543f7feef';
          const details = await usersClient.getUserDetails(userId);
          setUser(details);
        } catch (error) {
          setUser(null);
        }
        setLoading(false);
      }
      fetchUser();
    }, [id]);

    if (loading) {
      return <HeaderWrapper><CustomTypography>Loading...</CustomTypography></HeaderWrapper>;
    }
    if (!user) {
      return <HeaderWrapper><CustomTypography>User not found</CustomTypography></HeaderWrapper>;
    }

    return (
      <HeaderWrapper>
        <CustomButton
          variant="text"
          size="medium"
          onClick={() => navigate('/dashboard')}
          startIcon={<Box component="img" src={BackButton} alt="Back button" />}
            sx={{
              padding: '12px',
              borderRadius: '90px',
            }}
          label={
            <CustomTypography
              sx={{
                color: "#19A55F",
                fontSize: '16px',
                fontWeight: 700,
                lineHeight: '150%',
                letterSpacing: '0.32px',
              }}
            >
              All Users
            </CustomTypography>
          }
        />

        <UserInfoWrapper>
          <CustomAvatar
            user={{
              id: user?.id ?? '',
              email: user?.email ?? '',
              azureId: user?.azureId ?? '',
              avatar: user?.avatar ?? '',
              givenName: user?.given_name ?? user?.name?.split(' ')?.[0] ?? '',
              familyName: user?.family_name ?? user?.name?.split(' ')?.slice(1).join(' ') ?? '',
            }}
            sx={{
              width: '54px',
              height: '54px',
              padding: '10.8px 0px',
              gap: '13.5px',
              aspectRatio: '1 / 1',
              borderRadius: '43.2px',
            }}

            avatarContent={
              <CustomTypography
                sx={{
                  fontSize: '18.9px',
                  fontStyle: 'normal',
                  fontWeight: 700,
                  lineHeight: '140%',
                  letterSpacing: '0.189px',
                }}
              >
                {getInitials(
                  `${user?.given_name ?? user?.name?.split(' ')?.[0] ?? ''} ${user?.family_name ?? user?.name?.split(' ')?.slice(1).join(' ') ?? ''}`
                )}
              </CustomTypography>
            }
          />
          <NameEmailStatus>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CustomTypography
                sx={{
                  color: corePalette.offBlack100,
                  fontSize: '34px',
                  fontStyle: 'normal',
                  fontWeight: 500,
                  lineHeight: '140%',
                }}
              >
                {user.name || `${user.given_name || ''} ${user.family_name || ''}`}
              </CustomTypography>

              {getStatusChip(user.is_active ? 'ACTIVE' : 'INACTIVE')}
            </Box>

            <CustomTypography
              sx={{
                color: corePalette.grey100,
                fontFeatureSettings: `'liga' off, 'clig' off`,
                fontStyle: 'normal',
                letterSpacing: '0.32px',
              }}
            >
              {user.email}
            </CustomTypography>
          </NameEmailStatus>
        </UserInfoWrapper>
      </HeaderWrapper>
    );
}