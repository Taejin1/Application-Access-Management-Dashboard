import UserProfileHeader from "./UserProfileHeader/UserProfileHeader";
import ApplicationsDataGroup from "./UserProfileHeader/ApplicationsDataGroup";
import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import ProfileContentWrapper from "./ProfileContentWrapper";
import ApplicationsAccessList from './ApplicationsAccessList';
import LogoMini from '../../Icons/logo_mini.svg';
import GeneIcon from '../../Icons/Gene.svg';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useBaseSDK } from "../../../Contexts/BaseSDKContext";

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

  // // Test for getUserDetails API call 
  // // id is hardcoded rn cause the data displayed is mock data 
  // const id = '0159803e-ce66-46aa-ac6a-a5a543f7feef'
  // const { auth } = useBaseSDK();
  // const [userDetails, setUserDetails] = useState<{ id: string; name: string; email: string,
  //    is_active: boolean, avatar: string } | null>(null);
  
  // useEffect(() => {
  //   const fetchUser = async () => {
  //     try {
  //       const details = await auth.users.getUserDetails(id);
  //       setUserDetails(details);
  //       console.log('✅ get user details:', details);
  //     } catch (error) {
  //       console.error('API call failed:', error);
  //     }
  //   };
  //   fetchUser();
  // }, [id, auth]);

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