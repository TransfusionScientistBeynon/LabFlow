import './App.css';

import { useState, useEffect } from 'react';

import Navbar from './components/Navbar';

import Newrequest from './components/Newrequest';
import Hospitalview from './components/Hospitalview';
import Fullrequestview from './components/Fullrequestview';
import Labview from './components/Labview';
import Failedsubmission from './components/Failedsubmission';
import Unauthourised from './components/Unauthourised';
import Loading from './components/Loading';

import {retrieveUserInfo} from './services/userInfoService';
import {protectPage} from './auth/auth';



function App() {


const [userInfo, setUserInfo] = useState(null);

const [userRole, setUserRole] = useState(null);

const [currentPage, setCurrentPage] = useState("new");

const [successfulSubmission, setSuccessfulSubmission] = useState (false);

const [unsuccessfulSubmission, setUnsuccessfulSubmission] = useState (false); 

const [authorisationStatus, setAuthorisationStatus] = useState (null);

const [modalBoxState, setModalBoxState] = useState(false);



const [fullRequestData, setFullRequestData] = useState(null);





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

    console.log(userInformation.user, "This is userInformatin")
    setUserInfo(userInformation.user)

     

  } catch (error) {
    console.error("An error has occurred", error)
  }

}
  fetchUser();
  
}
  
, [] )

useEffect (() => {



},[currentPage]

)

if (authorisationStatus === null){
  return(
    <Loading>

    </Loading>

  )

}

if (authorisationStatus !== "Authorised"){
  return(
    <Unauthourised/>

  )
}


  return (
   <>

<div id="overlay" data-id="" className={authorisationStatus === "Authorised"  ? "overlayInactive" : "overlayActive"} name="overlay"> </div>
 
       
        
{/*This is a component I've made which allows us to add the Navigation bar easily and separates the page into key components. */}
<Navbar
  currentPage={currentPage}
  setCurrentPage={setCurrentPage}
  userInfo = {userInfo}
  
/>


{currentPage === 'new' && <Newrequest
   currentPage={currentPage}
   setCurrentPage={setCurrentPage}
   userInfo = {userInfo}
  successfulSubmission = {successfulSubmission}
    setSuccessfulSubmission = {setSuccessfulSubmission}
    unsuccessfulSubmission = {unsuccessfulSubmission}
    setUnsuccessfulSubmission = {setUnsuccessfulSubmission}
/>}




{currentPage === 'myRequests' &&
<Hospitalview 
  currentPage = {currentPage}
  setCurrentPage = {setCurrentPage}
  userInfo = {userInfo}
  fullRequestData = {fullRequestData}
  setFullRequestData = {setFullRequestData}
/>}

{currentPage === 'fullRequestView' && fullRequestData && (
    <Fullrequestview fullRequestData={fullRequestData} />
)}




{currentPage === 'Unsuccessful submission' &&

<Failedsubmission 
currentPage = {currentPage}
setCurrentPage = {setCurrentPage}
unsuccessfulSubmissionSubmission = {unsuccessfulSubmission}
setUnsuccessfulSubmission = {setUnsuccessfulSubmission}/>
}
</>
  )
}

export default App;