import UserProfileHeader from "./UserProfileHeader/UserProfileHeader";
import ApplicationsDataGroup from "./UserProfileHeader/ApplicationsDataGroup";
import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import ProfileContentWrapper from "./ProfileContentWrapper";
import ApplicationsAccessList from './ApplicationsAccessList';
import LogoMini from '../../Icons/logo_mini.svg';
import GeneIcon from '../../Icons/Gene.svg';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';


// API request imports
import axios from 'axios'
import { createUsersClient } from '../../../Utils/SDK/Clients/Users/Users.client';

// API request variables
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001/';
const axiosInstance = axios.create({ baseURL: BASE_URL });
const usersClient = createUsersClient(axiosInstance);



export default function UserProfilePage(): JSX.Element {

  // // Test for getUserDetails API call 
  // // id is hardcoded rn cause the data displayed is mock data 
  // const id = '0159803e-ce66-46aa-ac6a-a5a543f7feef'
  // const [userDetails, setUserDetails] = useState<{ id: string; name: string; email: string,
  //    is_active: boolean, avatar: string } | null>(null);
  
  // useEffect(() => {
  //   const fetchUser = async () => {
  //     try {
  //       const details = await usersClient.getUserDetails(id);
  //       setUserDetails(details);
  //       console.log('✅ get user details:', details);
  //     } catch (error) {
  //       console.error('API call failed:', error);
  //     }
  //   };
  //   fetchUser();
  // }, [id]);


    return (
        <>
          <UserProfileHeader/>
          <ApplicationsDataGroup/>
        </>
    );
}