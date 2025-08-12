import { AppBar, Box, styled } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { CustomAvatar } from '../../../Common/Avatar';
import { corePalette } from '../../../../Themes/colours';
import BackButton from '../../../Icons/AllUsersBackButton.svg';
import CustomChip from '../../../Common/Chip';
import { chipColours } from '../../../../Themes/colours';
import CustomTypography from '../../../Common/Typography';
import CustomButton from '../../../Common/Button';
import { getInitials } from '../../../../Utils/Misc/strings';
import { useSnackbar } from 'notistack';
import { usersClient } from '../../apiClients';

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
  zIndex: 0,
});

const UserInfoWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

const NameEmailStatus = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
});

const NameStatus = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

const getStatusChip = (status: string) => {
  if (status === 'ACTIVE') {
    return (
      <CustomChip
        label={status}
        colour={chipColours.chipGreenText}
        backgroundColour={chipColours.chipGreenBg}
        fontWeight="bold"
        size="small"
      />
    );
  }
  return (
    <CustomChip
      label={status}
      colour={chipColours.chipRedText}
      backgroundColour={chipColours.chipRedBg}
      fontWeight="bold"
      size="small"
    />
  );
};

export default function UserProfileHeader(): JSX.Element {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  //todo: remove if works fine
  /*useEffect(() => {
    async function fetchUser() {
      try {
        // Use userId from params if available, else fallback to a default/test id
        const userId = id ?? ''; //TODO: Fix
        const details = await usersClient.getUserDetails(userId);
        setUser(details);
      } catch {
        setUser(null);
      }
      setLoading(false);
    }
    fetchUser();
  }, [id]);*/

  // Ensures snackbar message only appears once
  const notifiedRef = useRef(false);
  const notifyOnceAndGo = (msg: string, to = '/dashboard') => {
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    enqueueSnackbar(msg, { variant: 'error' });
    navigate(to, { replace: true });
  };

  // Automatically redirects back to dashboard if id is invalid or returns no details
  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      setLoading(true);
      try {
        if (!id) {
          notifyOnceAndGo('Missing user id.');
          return;
        }
        const details = await usersClient.getUserDetails(id);
        if (cancelled) return;

        if (!details) {
          notifyOnceAndGo('User not found.');
          return;
        }
        setUser(details);
      } catch {
        notifyOnceAndGo('Failed to load user.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchUser();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <HeaderWrapper>
        <CustomTypography>Loading...</CustomTypography>
      </HeaderWrapper>
    );
  }
  if (!user) {
    return (
      <HeaderWrapper>
        <CustomTypography>User not found</CustomTypography>
      </HeaderWrapper>
    );
  }

  return (
    <HeaderWrapper>
      <CustomButton
        variant="text"
        size="medium"
        onClick={() => navigate('/dashboard')}
        startIcon={<Box component="img" src={BackButton} alt="Back button" />}
        label={<CustomTypography fontWeight="bold">All Users</CustomTypography>}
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
          avatarContent={
            <CustomTypography fontWeight="bold" fontSize="18.9px">
              {getInitials(
                `${user?.given_name ?? user?.name?.split(' ')?.[0] ?? ''} ${user?.family_name ?? user?.name?.split(' ')?.slice(1).join(' ') ?? ''}`,
              )}
            </CustomTypography>
          }
          sx={{
            width: '54px',
            height: '54px',
          }}
        />

        <NameEmailStatus>
          <NameStatus>
            <CustomTypography variant="h2" fontWeight="medium" lineHeight="140%" letterSpacing="0">
              {user.name || `${user.given_name || ''} ${user.family_name || ''}`}
            </CustomTypography>

            {getStatusChip(user.is_active ? 'ACTIVE' : 'INACTIVE')}
          </NameStatus>

          <CustomTypography color={corePalette.grey100}>{user.email}</CustomTypography>
        </NameEmailStatus>
      </UserInfoWrapper>
    </HeaderWrapper>
  );
}
