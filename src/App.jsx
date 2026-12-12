import './App.css';

import { useState, useEffect } from 'react';

import Loading from './components/Loading';
import HospitalLayout from './layouts/HospitalLayout';
import ReferralLabLayout from './layouts/ReferralLabLayout'

import {retrieveUserInfo} from './services/userInfoService';
import {protectPage} from './auth/auth';



function App() {


const [userInfo, setUserInfo] = useState(null);

const [userRole, setUserRole] = useState(null);

const [currentPage, setCurrentPage] = useState("new");



const [authorisationStatus, setAuthorisationStatus] = useState (null);



useEffect(() => {

async function decideIfUserAuthorised(){

  try{
  const userAuthorised = await protectPage()

  if (userAuthorised){
    setAuthorisationStatus(userAuthorised)
  }

  

}catch (error){
  console.error("Authorisation check Failed", error);

}
}

decideIfUserAuthorised()

}, [authorisationStatus]);

useEffect(() => {

async function fetchUser(){

  try {
    const userInformation = await retrieveUserInfo();

    console.log("This is userInformation", userInformation)
    setUserInfo(userInformation.user)
    setUserRole(userInformation.user.job_role)

    

     

  } catch (error) {
    console.error("An error has occurred", error)
  }

}
  fetchUser();

}
  
, [userRole] )

useEffect (() => {



},[currentPage]

)

if (authorisationStatus === null){
  return(
    <Loading>

    </Loading>

  )

}

//Hidden for now during testing.

//if (authorisationStatus !== "Authorised"){
 // return(
//    <Unauthourised/>

//  )
//}


  return (
   <>

{userRole?.includes('BMS-Hospital') && (<HospitalLayout userInfo={userInfo} setUserInfo={setUserInfo}/>)}

{userRole?.includes('BMS-ReferralLab') && (<ReferralLabLayout userInfo={userInfo} setUserInfo={setUserInfo}/>)}

</>
  )
}



export default App;