import '../App.css';

import { useState, useEffect } from 'react';

import Navbar from '../components/Navbar';

import Fullrequestview from '../components/Fullrequestview';

import {retrieveUserInfo} from '../services/userInfoService';

import ReferralLabView from '../components/ReferralLabView';



function ReferralLabLayout(userInfo, setUserInfo) {



const [currentPage, setCurrentPage] = useState("laboratoryWorkload");
const [fullRequestData, setFullRequestData] = useState(null);
const [viewFullRequest, setViewFullRequest] = useState(false);


useEffect (() => {



},[currentPage]

)



  return (
   <>


 
        
{/*This is a component I've made which allows us to add the Navigation bar easily and separates the page into key components. */}

<Navbar
  currentPage={currentPage}
  setCurrentPage={setCurrentPage}
  userInfo = {userInfo}
  setViewFullRequest={setViewFullRequest}
  
/>

<ReferralLabView currentPage={currentPage} setFullRequestData={setFullRequestData} setCurrentPage={setCurrentPage} viewFullRequest={viewFullRequest} setViewFullRequest={setViewFullRequest}/>




{currentPage === 'fullRequestView' && fullRequestData && (
    <Fullrequestview fullRequestData={fullRequestData} />
)}

</>

)

}

export default ReferralLabLayout;