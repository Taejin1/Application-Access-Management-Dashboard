import UserProfileHeader from "./UserProfileHeader/UserProfileHeader";
import ApplicationsDataGroup from "./UserProfileHeader/ApplicationsDataGroup";
import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import ProfileContentWrapper from "./ProfileContentWrapper";
import ApplicationsAccessList from './ApplicationsAccessList';
import LogoMini from '../../Icons/logo_mini.svg';
import GeneIcon from '../../Icons/Gene.svg';
// dummy data
  const apps = [
    {
      icon: LogoMini,
      name: 'ZERO Dash',
      roles: ['ADMIN', 'CURATOR', 'MTB CHAIR'],
    },
    { icon: GeneIcon, name: 'Insights', roles: ['ASSIGNED ROLE'] },
    {
      icon: LogoMini,
      name: 'Zero Conductor',
      roles: ['ASSIGNED ROLE'],
    },
    { icon: LogoMini, name: 'MTBNotes', roles: ['NO ACCESS'] },
    { icon: LogoMini, name: 'Beacon', roles: ['NO ACCESS'] },
  ];

export default function UserProfilePage(): JSX.Element {
    // todo fetch from backend
    const userGroups = ['ADMIN', 'CURATOR', 'MTB CHAIR'];
    return (
        <>
            <UserProfileHeader/>
            <ApplicationsDataGroup/>
            <ProfileContentWrapper>
              <UserGroupsSection
                groups={userGroups}
                onEdit={() => console.log('Edit groups clicked')}
              />
              <ApplicationsAccessList apps={apps} />
            </ProfileContentWrapper>
        </>
    );
}